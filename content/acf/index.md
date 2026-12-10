---
title: ACF & Custom Fields
publish: true
date: 2026-12-10
tags:
  - wordpress
  - acf
---

ACF stores structured fields on top of the post record. The working questions are: what kind of data is it, where does it live, and who edits it? Field types decide the data shape; field groups decide where the group appears in the admin; the template reads the field back in the same shape.

## Notes

- [[acf/field-types|Field types and their data shape]] — text, repeater, flexible content, relationship, image: what each returns
- [[acf/field-groups|Field groups and location rules]] — assigning a group to a post type, taxonomy, or user
- [[acf/relationships|Relationship and post-object fields]] — linking records without hard-coded IDs

## Backend vs frontend

- **Backend** — the field group, its layout, and the input validation the editor sees.
- **Frontend** — `get_field()` / `the_field()` reading the stored value; repeaters and flexible content loop out.
- Keep the field key and the template's read path named the same way so the data shape never has to be guessed.
