---
title: Field groups and location rules
publish: true
date: 2026-12-10
tags:
  - wordpress
  - acf
---

A field group bundles fields together and decides **where it appears** through location rules. Rules combine with AND; multiple rule groups combine with OR.

## Location targets

- **Post type** — show on a specific CPT or the default post/page.
- **Taxonomy term** — attach fields to a category, tag, or custom term edit screen.
- **User** — fields on the profile page.
- **Block** — fields for a specific block (ACF block).
- **Template / page** — narrower rules on the page or template.

## Presentation settings

- **Label placement** — left, top, or inside the field.
- **Instruction text** — the hint under the label; write it for the person entering data.
- **Conditional logic** — show a field only when another field has a chosen value.

## Order of thought

1. Who edits this, and on which screen?
2. What fields belong together on that screen?
3. Which field depends on another?

Related: [[acf/field-types|field types]].
