---
title: CPT & Taxonomy
publish: true
date: 2026-12-10
tags:
  - wordpress
  - cpt
  - taxonomy
---

A custom post type (CPT) is a named bucket of content with its own archive, slug, and admin menu. A taxonomy is a way to group records across types — categories and tags are themselves taxonomies. The two compose: register the type first, then attach one or more taxonomies to it.

## Notes

- [[cpt-taxonomy/registering-cpt|Registering a CPT]] — rewrite slug, archive support, menu position, and what `has_archive` controls
- [[cpt-taxonomy/registering-taxonomy|Registering a taxonomy]] — hierarchical vs flat, rewrite slug, and object association
- [[cpt-taxonomy/connecting-types|Connecting types and taxonomies]] — the `object_type` argument that wires a taxonomy to a CPT

## The wiring order

1. Register the CPT.
2. Register the taxonomy.
3. Attach the taxonomy to the CPT through `object_type`.
4. Flush rewrite rules once after the slug changes.
