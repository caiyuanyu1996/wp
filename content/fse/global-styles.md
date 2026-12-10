---
title: Global styles (theme.json)
publish: true
date: 2026-12-10
tags:
  - wordpress
  - fse
  - styles
---

`theme.json` is the theme's style and settings contract. It declares which blocks and features are available, the color palette, typography, spacing, and the default style every block inherits. The site editor's global styles UI then layers overrides on top.

## What theme.json holds

- **Settings** — features to enable or disable (wide alignment, color, custom units), block-level settings.
- **Styles** — defaults for elements and blocks: colors, typography, spacing, border.
- **Color palette / font sizes** — the choices exposed in the editor.
- **Style variations** — alternate style packs the user can switch between.

## Resolution order (most wins)

1. Block-instance style.
2. Global styles saved to the database.
3. Theme style variation.
4. `theme.json` defaults.
5. Block core defaults.

## Practical note

If a color or font is missing in the editor, it almost always means the setting or palette entry was not declared in `theme.json` — not that the block is broken.

Related: [[fse/block-themes|block themes]].
