// Everything the desktop build serves besides the app itself:
//   • the blog (Markdown in os/blog/posts/ → two virtual modules for the Blog
//     app and the Terminal, plus /blog/ pages and RSS feeds),
//   • crawlable /about/ pages built from src/constants,
//   • the JSON-LD in index.html and fa/index.html,
//   • site-urls.json, which build.mjs folds into sitemap.xml.
// Based on plugins/site.js by Reza Abdollahi (Rezaabdollahi7/portfolio).

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { blogFiles, contentModule, listModule, loadPosts } from "./lib/blog.js";
import { homeJsonLd, sitePages } from "./lib/pages.js";

const LIST_ID = "virtual:blog";
const CONTENT_ID = "virtual:blog/content";
const resolved = (id) => `\0${id}`;

const loadData = async (root) => {
  // A plain ESM module shared with the app (no aliases, no JSX).
  const data = await import(`${pathToFileURL(resolve(root, "src/constants/profile.js")).href}?t=${Date.now()}`);
  const hub = JSON.parse(readFileSync(resolve(root, "../projects.json"), "utf8"));
  return { data, hub };
};

const TYPES = { ".xml": "application/xml; charset=utf-8", ".html": "text/html; charset=utf-8" };

export default function site({ postsDir = "blog/posts" } = {}) {
  let root = process.cwd();
  let outDir = "dist";
  let isBuild = false;
  const dir = () => resolve(root, postsDir);
  const posts = () => loadPosts(dir(), { includeDrafts: !isBuild });

  const build = async () => {
    const list = posts();
    const { data, hub } = await loadData(root);
    const blog = blogFiles(list, { profile: data.profile, socials: data.socials });
    const pages = sitePages(data, hub, list);
    return { ...blog.files, ...pages.files, "site-urls.json": `${JSON.stringify([...pages.urls, ...blog.urls], null, 1)}\n` };
  };

  return {
    name: "portfolio-site",

    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
      isBuild = config.command === "build";
    },

    resolveId(id) {
      if (id === LIST_ID || id === CONTENT_ID) return resolved(id);
    },

    load(id) {
      if (id !== resolved(LIST_ID) && id !== resolved(CONTENT_ID)) return;
      const list = posts();
      // `vite build --watch` rebuilds when a post changes (dev uses the watcher below).
      if (isBuild && existsSync(dir())) {
        for (const name of readdirSync(dir())) this.addWatchFile(join(dir(), name));
      }
      return id === resolved(LIST_ID) ? listModule(list) : contentModule(list);
    },

    // The structured data on the two desktop entry pages comes from the same
    // profile data as everything else, so it never drifts.
    async transformIndexHtml(html, ctx) {
      if (!html.includes("<!-- site:jsonld -->")) return html;
      const lang = /(^|\/)fa\/index\.html$/.test(ctx.filename ?? ctx.path ?? "") ? "fa" : "en";
      const { data, hub } = await loadData(root);
      return html.replace("<!-- site:jsonld -->", homeJsonLd(data, hub, lang));
    },

    configureServer(server) {
      server.watcher.add(dir());
      const refresh = (file) => {
        if (!file.startsWith(dir())) return;
        for (const id of [LIST_ID, CONTENT_ID]) {
          const mod = server.moduleGraph.getModuleById(resolved(id));
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", refresh);
      server.watcher.on("change", refresh);
      server.watcher.on("unlink", refresh);

      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? "").split("?")[0];
        if (!/^(\/fa)?\/(blog|about)(\/|$)/.test(path)) return next();
        let files;
        try {
          files = await build();
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          return res.end(String(err.stack ?? err));
        }
        let key = path.replace(/^\//, "");
        if (!/\.(xml|html)$/.test(key)) key = `${key.replace(/\/?$/, "/")}index.html`;
        const body = files[key];
        if (!body) return next();
        res.setHeader("Content-Type", TYPES[key.slice(key.lastIndexOf("."))]);
        res.end(body);
      });
    },

    async closeBundle() {
      if (!isBuild) return;
      const files = await build();
      // A renamed or deleted post must not leave its old page behind.
      for (const d of ["blog", "about", "fa/blog", "fa/about"]) rmSync(join(outDir, d), { recursive: true, force: true });
      for (const [file, body] of Object.entries(files)) {
        const target = join(outDir, file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, body);
      }
      this.info?.(`wrote ${Object.keys(files).length} static files`);
    },
  };
}
