---
name: coding-style
description: This project's code style. Covers indentation, formatting, Vue and TypeScript files{{laravelDescription}}. Use whenever you write or review code in this project.
---

# Code style

These are this project's own rules, and the team edits them as the project grows. {{cli}} wrote the first version and never changes it again, apart from the indentation section when you run `{{cli}} indent`.

## Consistency first

Before you write a file, open one beside it in the same folder and match what it does. These rules are defaults for new code. Where existing code deliberately does something else, follow it.

<!-- dunarc:indent:start -->
<!-- dunarc:indent:end -->

## Formatting

{{format}}

## Vue and TypeScript

- Single-file components start with `<script setup lang="ts">`, then `<template>`. No Options API and no plain JavaScript files.
- Type props with `defineProps<{ ... }>()` and events with `defineEmits<{ ... }>()`. Give props defaults with `withDefaults`.
- Import from `@/` rather than long relative paths.
- Build pages from the `X*` components. The `{{skill}}` skill says how.
- Keep logic that several pages share in a composable (`useSomething.ts`) beside the code that uses it.
<!-- laravel -->

## Laravel

This is an Inertia application, so pages get their data from controllers, not from a JSON API.

### Controllers

- Thin: authorise, accept a Form Request, call an Action, then return an Inertia page or a redirect.
- No multi-step writes, mail or other side effects in a controller.
- Page names match the file under `resources/js/pages` exactly, such as `Inertia::render('orders/Index')`.
- Shape what a page gets. Never pass a whole model with its hidden fields.
- Redirect with a flash message: `back()->with('success', 'Saved.')`. The keys are `success`, `error`, `warning` and `info`.

### Actions

- State changes and anything with more than one step live in `app/Actions`, one class per job with one public `handle()` method.
- Controllers, commands and listeners call the same Action, so the rules live in one place.
- Writes that must succeed or fail together run in a database transaction.

### Form Requests

- Every validation has its own class in `app/Http/Requests`, never inline in a controller.
- Rules are arrays, such as `['required', 'string']`, never pipe strings.
- Any `Rule::` call makes the rules a multi-line array, with `Rule::` on its own line.
- Values from a fixed list use a backed enum with `Rule::enum()`, never `'in:draft,active'`.

```php
'status' => [
    'required',
    Rule::enum(OrderStatus::class),
],
```

### Enums

- Backed enums live in `app/Enums`. Case names and stored values are the same `UPPER_SNAKE_CASE` string.
- Every enum has `label(): string` for the text people see.
- Read the stored value with `enum_value()` from `Illuminate\Support`, rather than `->value`.
- Pages get an enum as `{ value, label }`.

```php
enum OrderStatus: string
{
    case PENDING = 'PENDING';
    case PAID = 'PAID';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Pending',
            self::PAID => 'Paid',
        };
    }
}
```

### Models

- Guard instead of filling: `protected $guarded = ['id'];`, never `$fillable`.
- Columns that hold an enum are cast to it in `casts()`.
- Members go in this order: relationships, helpers, accessors and mutators, scopes, then `casts()` and `booted()`.
- Every new model gets a factory, with named states such as `Order::factory()->paid()`.
<!-- uuid -->
- New models use UUIDv7 primary keys with Laravel's `HasUuids` trait, and their migrations use `$table->uuid('id')->primary()` and `foreignUuid()`. Framework tables keep Laravel's defaults.
<!-- /uuid -->
<!-- increments -->
- New models use Laravel's auto-incrementing `id`, with `$table->id()` and `foreignId()` in migrations.
<!-- /increments -->

### Artisan commands

- Name the project's own commands `{{prefix}}:{domain}:{action}`, such as `{{prefix}}:orders:close-stale`, so `php artisan list {{prefix}}` shows them all.
- Use the `#[Signature]` and `#[Description]` attributes.
- `handle()` returns `self::SUCCESS` or `self::FAILURE`, and calls an Action for the real work.

### Tests

- Run the narrowest tests for a change first: `php artisan test --compact --filter=Name`.
- If `tests/Unit/Architecture` exists, run it before the feature tests.
<!-- /laravel -->
