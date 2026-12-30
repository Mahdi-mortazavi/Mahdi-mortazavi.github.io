---
title: How to make an animated GitHub profile README with your own name
date: 2026-12-30
summary: GitHub strips scripts from a README but still plays SVG animation. Here is how to use that to turn a year of your contributions into your name, free and without a token.
tags: [GitHub, SVG, open source]
cover: /images/blog/animated-github-profile-readme.webp
coverAlt: The name MAHDI spelled in black dots on an orange background, with the busiest days in white
---

Your GitHub profile has one place where you control the design: the README of the repository named after you. Most profiles fill it with badges and statistics cards. You can also make it move, with a picture drawn from your own work.

## What GitHub allows in a README

A README is cleaned before it is shown. Scripts, styles and embedded pages are removed. Images stay, and an SVG file is an image that can carry its own animation. That leaves one simple rule: anything you want to move has to be worked out in advance and written into the file.

This is also why a mouse can't affect it. The picture plays, but it can't react.

## The quick way

I made a small free tool for this, called [Dots](https://mahdi-mortazavi.github.io/Mahdi-mortazavi/dots/). Every dot is one day of your last year on GitHub. The days spell your name, line up as your contribution calendar, then count your contributions.

1. Open [Dots](https://mahdi-mortazavi.github.io/Mahdi-mortazavi/dots/) and type your name and GitHub username.
2. Pick a colour.
3. Download the file and add it to your README like any other image.

You can type a name in Persian, Greek or Japanese too. The page reads the letters from the fonts on your device.

## The version that updates every day

A downloaded file stays as it was on that day. To keep it current, let GitHub Actions redraw it. In your profile repository, add `.github/workflows/dots.yml`:

```yaml
name: Dots
on:
  schedule: [{ cron: "23 5 * * *" }]
  workflow_dispatch:
permissions:
  contents: write
jobs:
  draw:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: Mahdi-mortazavi/Mahdi-mortazavi/dots@main
        with:
          name: "Your Name"
          color: tomato
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add dots
          git diff --cached --quiet || (git commit -m "Draw today" && git push)
```

Open the **Actions** tab, choose **Dots** and press **Run workflow**. Then put this at the top of `README.md`:

```html
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="dots/dots-still.svg" />
  <source media="(max-width: 699px)" srcset="dots/dots-phone.svg" />
  <img src="dots/dots.svg" width="100%" alt="Your Name, drawn with a year of GitHub contributions" />
</picture>
```

The first line shows a still picture to people who have asked their device for less motion. The second gives phones a taller version, because a wide banner is unreadable on a small screen.

## What it can't do yet

- The daily Action draws Latin letters only. For other alphabets, download the file from the page.
- The Action is new. If it fails on your repository, [tell me what the log says](https://github.com/Mahdi-mortazavi/Mahdi-mortazavi/issues/new/choose).
- To preview your year, the page asks a public contributions service for it. Leave the username empty and nothing is sent. The Action asks GitHub directly.

## If you would rather build your own

Three things took me the longest to learn:

- **Draw text as outlines.** An image in a README can't load a web font, so ordinary text falls back to whatever the reader has.
- **Give phones their own file.** The `<picture>` element works in a README, and it is the only way to change the layout by screen size.
- **Write the important words as real text too.** Search engines and screen readers don't read the letters inside a picture.

You can see mine running at the top of [my GitHub profile](https://github.com/Mahdi-mortazavi), and [the code is open](https://github.com/Mahdi-mortazavi/Mahdi-mortazavi/tree/main/dots).
