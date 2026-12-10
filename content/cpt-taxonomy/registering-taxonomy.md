---
title: Registering a taxonomy
publish: true
date: 2026-12-10
tags:
  - wordpress
  - taxonomy
---

`register_taxonomy()` declares a grouping scheme. The big choice is **hierarchical** (like categories, parent/child) vs **flat** (like tags, free entry).

## Arguments that matter most

- `hierarchical` — true for a tree, false for flat tags.
- `object_type` — which post types this taxonomy is attached to (see [[cpt-taxonomy/connecting-types|connecting types]]).
- `rewrite` — the archive slug.
- `show_in_rest` — REST/block editor support.
- `labels` — the admin names for the singular/plural and the "add new" screen.

## Hierarchical vs flat

| | Hierarchical | Flat |
|---|---|---|
| Example | Category | Tag |
| Structure | Parent → child terms | No nesting |
| UI | Checkbox / parent dropdown | Tag input |

Related: [[cpt-taxonomy/registering-cpt|registering a CPT]].
