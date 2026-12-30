// Crawlable /about/ pages in English and Persian, built from the same data as
// the desktop. The desktop's #/ routes can't be indexed; these can. Project
// pages already live at /p/<slug>/ (build.mjs), so they are linked, not copied.

import {
  AUTHOR, LANGS, PERSON_ID, SITE, WEBSITE_ID, base, breadcrumbLd, escapeHtml, jsonLd, other, page,
  personLd, siteFooter, siteHeader, websiteLd,
} from "./html.js";
import { pickVersion, postListHtml } from "./blog.js";

export const aboutPath = (lang) => `${base(lang)}/about/`;

const L = {
  en: {
    home: "Home", title: "About Mahdi Mortazavi · CTO and Full-Stack Engineer in Isfahan",
    description: "Mahdi Mortazavi (مهدی مرتضوی) is a CTO, full-stack engineer and product builder in Isfahan, Iran: Senagh, Zista Health, and open-source tools like relay and Angaros.",
    about: "About", roles: "What I lead", projects: "Things I have built", all: "All projects", skills: "What I work with",
    how: "How I work", writing: "Latest writing", contact: "Get in touch", resume: "Resume (PDF)", email: "Email me", desktop: "Open the interactive desktop",
  },
  fa: {
    home: "خانه", title: "درباره مهدی مرتضوی · مدیر فنی و توسعه‌دهنده فول‌استک",
    description: "مهدی مرتضوی، مدیر فنی، توسعه‌دهنده فول‌استک و سازنده محصول در اصفهان: ثناق، Zista Health و ابزارهای متن‌باز ریلی، آنگاروس، تک‌نقطه و سودا.",
    about: "درباره من", roles: "کارهایی که هدایت می‌کنم", projects: "چیزهایی که ساخته‌ام", all: "همه پروژه‌ها", skills: "با چه کار می‌کنم",
    how: "چطور کار می‌کنم", writing: "تازه‌ترین نوشته‌ها", contact: "ارتباط با من", resume: "رزومه (PDF)", email: "ایمیل بزنید", desktop: "باز کردن دسکتاپ تعاملی",
  },
};

const renderAbout = (data, hub, lang, posts) => {
  const l = L[lang];
  const fa = lang === "fa";
  const profile = fa ? { ...data.profile, ...data.profileFa } : data.profile;
  const ventures = data.ventures.map((v) => (fa ? { ...v, ...data.venturesFa[v.id] } : v));
  const path = aboutPath(lang);
  const graph = [
    websiteLd(),
    {
      "@type": "ProfilePage",
      "@id": `${SITE}${path}#page`,
      url: SITE + path,
      name: l.title,
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    },
    personLd(data.profile, data.socials, lang),
    breadcrumbLd([[l.home, `${base(lang)}/`], [l.about, path]]),
  ];
  const latest = posts.slice(0, 3);
  const body = `${siteHeader(lang, { active: "about", otherHref: aboutPath(other(lang)), appHash: "#/about" })}
    <main>
      <section class="hero">
        <img src="${profile.avatar}" alt="${AUTHOR[lang]}" width="132" height="132">
        <div>
          <h1>${AUTHOR[lang]}</h1>
          <p class="lede">${escapeHtml(profile.title)} · ${escapeHtml(profile.location)}</p>
          <p class="meta"><span>${escapeHtml(profile.availability)}</span></p>
        </div>
      </section>
      <p class="btns">
        <a class="btn primary" href="mailto:${profile.email}">${l.email}</a>
        <a class="btn" href="${profile.resumeUrl}">${l.resume}</a>
        <a class="btn" href="${base(lang)}/">${l.desktop}</a>
      </p>

      <h2>${l.about}</h2>
      <div class="prose">
        ${profile.summary.map((s) => `<p>${escapeHtml(s)}</p>`).join("\n        ")}
      </div>

      <h2>${l.roles}</h2>
      <dl class="features">
        ${ventures.map((v) => `<div><dt>${v.href ? `<a href="${v.href}">${escapeHtml(v.name)}</a>` : escapeHtml(v.name)} · ${escapeHtml(v.role)}</dt><dd>${escapeHtml(v.text)}</dd></div>`).join("\n        ")}
      </dl>

      <h2>${l.projects}</h2>
      <ul class="grid">
${hub.projects.slice(0, 6).map((p) => {
    const name = fa ? (data.projectNamesFa[p.slug] ?? p.name) : p.name;
    const tagline = fa ? p.taglineFa : p.tagline;
    return `        <li class="card"><a href="/p/${p.slug}/"><img src="/assets/og/${p.slug}.png" alt="${escapeHtml(`${name}: ${tagline}`)}" width="1200" height="630" loading="lazy" decoding="async"><h3>${escapeHtml(name)}</h3><p>${escapeHtml(fa ? p.descFa : p.desc)}</p></a></li>`;
  }).join("\n")}
      </ul>
      <p><a href="/p/">${l.all}</a></p>

      <h2>${l.how}</h2>
      <ul class="bullets">
        ${(fa ? data.funFactsFa : data.funFacts).map((f) => `<li>${escapeHtml(f)}</li>`).join("\n        ")}
      </ul>

      <h2>${l.skills}</h2>
      <dl class="skills">
        ${data.skills.map((g) => `<div><dt>${escapeHtml(fa ? (data.skillCategoriesFa[g.category] ?? g.category) : g.category)}</dt><dd>${g.items.join(" · ")}</dd></div>`).join("\n        ")}
      </dl>
${latest.length ? `
      <h2>${l.writing}</h2>
      <ul class="list">
${postListHtml(latest, lang)}
      </ul>` : ""}

      <h2>${l.contact}</h2>
      <ul class="bullets">
        <li><a href="mailto:${profile.email}">${profile.email}</a></li>
        ${data.socials.filter((s) => s.href.startsWith("https://") && s.id !== "whatsapp").map((s) => `<li><a href="${s.href}" rel="me noopener" target="_blank">${s.label} · <bdi>${s.handle}</bdi></a></li>`).join("\n        ")}
      </ul>
    </main>
${siteFooter(lang, profile, data.socials, "#/about")}`;
  return page({
    lang, title: l.title, description: l.description, path,
    alternates: { en: aboutPath("en"), fa: aboutPath("fa") },
    type: "profile",
    head: `<meta property="profile:first_name" content="${fa ? "مهدی" : "Mahdi"}">
    <meta property="profile:last_name" content="${fa ? "مرتضوی" : "Mortazavi"}">
    ${jsonLd(graph)}`,
    body,
  });
};

export const sitePages = (data, hub, posts) => {
  const files = {};
  const urls = [];
  for (const lang of LANGS) {
    files[`${aboutPath(lang).slice(1)}index.html`] = renderAbout(data, hub, lang, posts.filter((p) => pickVersion(p, lang)));
    urls.push({ path: aboutPath(lang), alternates: { en: aboutPath("en"), fa: aboutPath("fa") }, priority: 0.9, images: [data.profile.photo] });
  }
  return { files, urls };
};

// JSON-LD for the two desktop entry pages (/ and /fa/).
export const homeJsonLd = (data, hub, lang) => {
  const path = `${base(lang)}/`;
  return jsonLd([
    websiteLd(),
    {
      "@type": "ProfilePage",
      "@id": `${SITE}${path}#page`,
      url: SITE + path,
      name: lang === "fa" ? "مهدی مرتضوی · مدیر فنی و توسعه‌دهنده فول‌استک" : "Mahdi Mortazavi · CTO and Full-Stack Engineer",
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
      primaryImageOfPage: `${SITE}/og-card.png`,
    },
    personLd(data.profile, data.socials, lang),
    {
      "@type": "ItemList",
      "@id": `${SITE}/#projects`,
      name: lang === "fa" ? "پروژه‌های متن‌باز مهدی مرتضوی" : "Open-source projects by Mahdi Mortazavi",
      itemListElement: hub.projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE}/p/${p.slug}/` })),
    },
  ]);
};
