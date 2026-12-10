---
title: Filters
publish: true
date: 2026-12-10
tags:
  - wordpress
  - hooks
---

A **filter** takes a value, passes it through callbacks, and hands back a modified value. The callback must return the value — changed or unchanged. Dropping the return is the classic filter bug.

## Anatomy

```php
add_filter( 'the_content', 'my_filter_content' );
function my_filter_content( $content ) {
    // modify $content
    return $content;
}
```

- The first argument is the value being filtered.
- Other arguments follow if the filter passes them.
- Always `return` the value.

## Common filters

- `the_content` — alter post content before print.
- `manage_edit-{post_type}_columns` / column render — admin table columns.
- `query_vars`, `pre_get_posts` — adjust what the main query fetches.
- `upload_mimes` — allowed file types.

## Actions vs filters

| | Action | Filter |
|---|---|---|
| Purpose | Side effect | Mutate a value |
| Return | None required | Must return the value |
| Example | Register a CPT | Amend content before output |

See [[hooks/actions|actions]] and [[hooks/priority-and-args|priority and arguments]].
