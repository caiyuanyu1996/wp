---
title: Actions
publish: true
date: 2026-12-10
tags:
  - wordpress
  - hooks
---

An **action** fires at a defined point in execution and lets you run a side effect. Nothing is returned; you do the thing — register a type, send a notification, write to a log, enqueue a script.

## Anatomy

```php
add_action( 'init', 'my_callback', 10, 1 );
function my_callback() {
    // do the side effect
}
```

- `init` — the hook name WordPress fires.
- `my_callback` — your function hooked to it.
- `10` — priority (lower runs first).
- `1` — number of arguments the callback accepts.

## Where actions belong

- Register CPTs and taxonomies on `init`.
- Enqueue assets on `wp_enqueue_scripts` (front) or `admin_enqueue_scripts` (admin).
- React to a post transition on `save_post`, `transition_post_status`.

## Rule of thumb

If the job is "do something here, output or side effect" — it is an action. If it is "change this value before it goes out" — see [[hooks/filters|filters]].
