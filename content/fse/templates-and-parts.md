---
title: Templates and template parts
publish: true
date: 2026-12-10
tags:
  - wordpress
  - fse
---

The layout is a stack: a **template** decides the page skeleton, and **template parts** are the repeated pieces dropped into it. One part can be reused across many templates — change the part once, and every template using it updates.

## The hierarchy

1. **Template** — the whole page: header slot, main content area, footer slot. Files like `index.html`, `single.html`, `archive.html`.
2. **Template part** — a self-contained block chunk: `header.html`, `footer.html`, sidebar. Referenced from the template with `<!-- wp:template-part ... -->`.
3. **Block inside a part or template** — the actual content blocks (paragraph, heading, query loop, post content).

## Template hierarchy in FSE

The same fallback order as classic themes, resolved against block templates:

- A matching `single.html` / `archive.html` / `page.html` beats `index.html`.
- `index.html` is the last-resort template.

## Edit locations

- **Part** — changes propagate to every template that references it.
- **Template** — affects only that layout.
- **Saved custom template** — stored in the database; it shadows the theme's shipped file until restored.

Related: [[fse/block-themes|block themes]], [[fse/block-patterns|block patterns]].
