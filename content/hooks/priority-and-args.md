---
title: Priority and accepted arguments
publish: true
date: 2026-12-10
tags:
  - wordpress
  - hooks
---

When you attach a callback, two numbers decide **when** it runs and **what** it receives: priority and accepted arguments.

## Priority

- Integer, default `10`. Lower numbers run earlier; higher run later.
- Same-priority callbacks run in the order they were added.
- Use a later priority to run after another callback that already modified the value.

```php
add_action( 'init', 'first', 5 );
add_action( 'init', 'second', 20 );
```

## Accepted arguments

- The third `add_action` / `add_filter` argument says how many arguments the callback accepts.
- If the hook passes two variables but your callback only declares one, the second is unavailable.
- Match the callback signature to the hook's documented args.

```php
add_filter( 'manage_posts_columns', 'add_column', 10, 1 );
```

## Debugging order

If a value looks overwritten, list callbacks on the hook (`has_action` / `did_action`) and check which priority ran last.

Related: [[hooks/actions|actions]], [[hooks/filters|filters]].
