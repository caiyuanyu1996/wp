---
title: Block themes
publish: true
date: 2026-12-10
tags:
  - wordpress
  - fse
---

A block theme replaces PHP template files with **HTML templates containing block markup** (`<!-- wp:... -->`). Its front controller is `index.html` in the theme, and the site editor can assemble pages from these templates.

## What a block theme ships

- `theme.json` — settings, colors, typography, spacing, and style defaults
- `templates/` — page-level layout templates (`index.html`, `single.html`, `archive.html`)
- `parts/` — reusable chunks (`header.html`, `footer.html`, `sidebar.html`)
- `patterns/` — pre-arranged blocks a user can insert
- `assets/` — CSS, JS, and media referenced by the theme

## Block theme vs classic theme

| | Block theme | Classic PHP theme |
|---|---|---|
| Layout | Block markup in `.html` | PHP template files |
| Editing | Site editor + blocks | Custom admin + PHP |
| Style source | `theme.json` + block stylesheet | `style.css`, template functions |
| Override model | Template parts and patterns | Child-theme PHP overrides |

## Where to look first

- A page's layout traces back through the template → template part → block pattern.
- If an edit "doesn't stick," check whether it was saved to the database and is overriding the shipped template.

See [[fse/templates-and-parts|templates and template parts]] for the layout hierarchy.
