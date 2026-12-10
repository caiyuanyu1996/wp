---
title: Relationship and post-object fields
publish: true
date: 2026-12-10
tags:
  - wordpress
  - acf
---

These fields link one record to another inside WordPress. They store a reference (post ID) rather than a copy, so the linked record can move or update without the link breaking.

## Relationship vs Post Object

- **Relationship** — searchable, repeatable selection; can limit to a post type or taxonomy; returns IDs or objects.
- **Post Object** — single or multiple pick from a dropdown; similar return shape, simpler UI.

## Return format

- **ID** — lightest; fetch the post yourself in the template.
- **Post object** — ready to use, but heavier per field.

## Why not a plain text link

A typed slug or title drifts when the record is renamed or moved. Storing the ID keeps the reference stable, and the template resolves the current title/permalink at render time.

Related: [[acf/field-types|field types]], [[cpt-taxonomy/connecting-types|connecting types]].
