---
title: Field types and their data shape
publish: true
date: 2026-12-10
tags:
  - wordpress
  - acf
---

The field type decides **what `get_field()` returns**. Pick the type to match the data shape you actually need in the template, not the editor's convenience.

## Common shapes

| Type | Returns in the template |
|---|---|
| Text / Textarea / Email | A string |
| Number | Number or numeric string |
| True/false | Boolean |
| Select / Radio | The stored value (or array if multiple) |
| Image | Attachment ID, array, or URL per setting |
| Relationship / Post Object | Post ID, array of IDs, or post objects |
| Repeater | Rows; loop with `have_rows()` |
| Flexible content | Layout blocks; loop over each row's layout |
| Gallery | Array of attachment IDs / arrays |

## The trap to avoid

- Choosing a text field for something that should link to a record → later you have a typed string that can drift. Use [[acf/relationships|relationship fields]].
- Nested repeaters inside repeaters: the data gets deep fast. Flatten where you can, and read the nesting back in the same order.

Related: [[acf/field-groups|field groups and location rules]].
