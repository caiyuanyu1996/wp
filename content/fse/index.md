---
title: FSE & Block Editor
publish: true
date: 2026-12-10
tags:
  - wordpress
  - fse
---

Full-site editing builds the page from a **theme composition**: a block theme ships templates and template parts as block markup, and the site editor composes them. The mental model that helps most is to stop thinking "theme = PHP files" and start thinking "theme = a set of block layouts that slot together."

## Notes

- [[fse/block-themes|Block themes]] — what a block theme actually contains, and how it differs from a classic PHP theme
- [[fse/templates-and-parts|Templates and template parts]] — the layout hierarchy, where each piece lives, and what edits land on the site vs the theme
- [[fse/block-patterns|Block patterns]] — reusable block arrangements, patterns vs synced patterns vs template parts
- [[fse/global-styles|Global styles]] — theme.json, style variations, and where colors/typography resolve

## The split to keep straight

- **Theme** — the shipped defaults: templates, parts, patterns, styles.
- **Saved to the database** — changes made in the site editor that override the theme for this site.
- **Child theme / theme files** — what you edit when a change should travel with the theme.
