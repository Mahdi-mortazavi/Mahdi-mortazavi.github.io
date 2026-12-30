# Blog posts

One Markdown file per language: `posts/<slug>.en.md`, `posts/<slug>.fa.md`. The two files with the same slug become one post in two languages, linked with `hreflang`.

```yaml
---
title: Required
date: 2026-12-30          # required
summary: Shown in lists and in search results
tags: [relay, networking]
cover: /images/blog/my-post.webp   # 1600×900, in os/public/images/blog/
coverAlt: What the cover shows
updated: 2027-01-10       # optional
draft: true               # optional: visible in `npm run dev`, never published
---
```

Push to `main` and the site builds the post into the Blog app, `/blog/<slug>/`, the RSS feeds and the sitemap.
