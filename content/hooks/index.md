---
title: Hooks
publish: true
date: 2026-12-10
tags:
  - wordpress
  - hooks
---

WordPress runs on hooks: **actions** fire at a point and do something, **filters** take a value, change it, and hand it back. Almost every custom behaviour — altering the query, changing output, saving data on transition — attaches through one of the two.

## Notes

- [[hooks/actions|Actions]] — `do_action` / `add_action`, and the points where a side effect belongs
- [[hooks/filters|Filters]] — `apply_filters` / `add_filter`, and how a value is passed through
- [[hooks/priority-and-args|Priority and accepted arguments]] — why order matters, and how many args the callback receives

## Rule of thumb

- Side effect, output at a fixed point → **action**.
- Mutate a value before it is used or printed → **filter**.
