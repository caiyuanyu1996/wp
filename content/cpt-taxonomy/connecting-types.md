---
title: Connecting types and taxonomies
publish: true
date: 2026-12-10
tags:
  - wordpress
  - cpt
  - taxonomy
---

The link between a CPT and a taxonomy is the taxonomy's `object_type` argument. A taxonomy can attach to several types at once, and a type can carry several taxonomies.

## Two ways to wire it

1. **In the taxonomy registration** — pass `object_type => ['book', 'chapter']` to `register_taxonomy()`.
2. **In the CPT registration** — pass `taxonomies => ['genre', 'author']` to `register_post_type()`.

Both produce the same association; keeping one place as the source of truth avoids double wiring.

## Rewrite reminder

After a new slug or association, flush rewrite rules once so the type archive and term archive resolve.

Related: [[cpt-taxonomy/registering-cpt|registering a CPT]], [[cpt-taxonomy/registering-taxonomy|registering a taxonomy]].
