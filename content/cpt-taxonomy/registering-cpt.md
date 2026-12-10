---
title: Registering a CPT
publish: true
date: 2026-12-10
tags:
  - wordpress
  - cpt
---

`register_post_type()` declares a content bucket. The arguments split into three groups: labels and admin UI, the rewrite/permalink shape, and what features the type supports.

## Arguments that matter most

- `public` — whether the type is exposed on the site and admin.
- `has_archive` — whether an archive listing exists, and its slug.
- `rewrite` — the permalink slug; set `slug` here.
- `supports` — title, editor, thumbnail, excerpt, custom fields, page-attributes.
- `menu_position` / `menu_icon` — admin placement.
- `show_in_rest` — required for the block editor REST and Gutenberg support.

## After registering

- **Flush rewrite rules** once after changing the slug or `has_archive` (save Permalinks, or `flush_rewrite_rules()`).
- Attach taxonomies through [[cpt-taxonomy/registering-taxonomy|registering a taxonomy]] or `taxonomies` in the same call.

## Order

Register on the `init` hook, not earlier — see [[hooks/actions|actions]].
