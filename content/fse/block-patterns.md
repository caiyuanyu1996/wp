---
title: Block patterns
publish: true
date: 2026-12-10
tags:
  - wordpress
  - fse
  - patterns
---

A **pattern** is a saved arrangement of blocks that can be inserted into any content. Patterns are the middle ground between a single block and a full template: they solve "this combination keeps coming back."

## Pattern variants

- **Theme pattern** — shipped in `patterns/`, registered in the theme, available to every site using the theme.
- **Synced pattern** — created in the editor, stored in the database; one edited copy propagates everywhere it is inserted. Acts like a reusable part.
- **Unsynced pattern** — inserted as independent copies; editing one does not affect the others.

## Patterns vs parts

| | Pattern | Template part |
|---|---|---|
| Scope | Inserted inside content | A layout region of the page |
| Insertion | User inserts into a block area | Wired into a template |
| Reuse | Content arrangement | Header/footer/sidebar-style region |

## When to use which

- Repeated section inside posts or pages → pattern.
- Region shared across the whole site → template part.
- Same blocks you always place together → start with a pattern, promote to a part only when it becomes a page region.

See [[fse/templates-and-parts|templates and parts]].
