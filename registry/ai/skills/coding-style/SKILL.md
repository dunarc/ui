---
name: coding-style
description: This project's code style for every file. Covers indentation, formatting, and Vue and TypeScript.{{backendDescription}} Use whenever you write or review code in this project.
---

# Code style

These are this project's own rules, and the team edits them as the project grows. {{cli}} wrote the first version and never changes it again, apart from the indentation section when you run `{{cli}} indent`.

This file applies to every file in the project and says which rule files to read. The rules themselves are in `rules/`.

## Consistency first

Before you write a file, open one beside it in the same folder and match what it does. These rules are defaults for new code. Where existing code deliberately does something else, follow it.

<!-- dunarc:indent:start -->
<!-- dunarc:indent:end -->

<!-- map -->
## Where things are

[rules/map.md](rules/map.md) says where each kind of file lives, and which files to change for common changes. Read it before you look for a file or add one.
<!-- /map -->

## What to read for the task

Read the rule file for every kind of file you touch, before you write it.

### Vue, TypeScript and CSS

1. Read [rules/vue-typescript.md](rules/vue-typescript.md)
2. Read [rules/objects.md](rules/objects.md), because almost every file builds objects
3. Read the `{{skill}}` skill before you build any page or component
4. Read [rules/formatting.md](rules/formatting.md) for the formatter to run afterwards
<!-- laravel -->

### PHP

The backend is Laravel, and its rules are in the `laravel-style` skill. Read it before you write PHP, and before you write a page that gets its data from a controller, because that skill says what a page receives.
<!-- /laravel -->

## Quick reference

| Topic | File |
| --- | --- |
<!-- map -->
| Where each kind of file lives | [rules/map.md](rules/map.md) |
<!-- /map -->
| Formatters | [rules/formatting.md](rules/formatting.md) |
| Vue and TypeScript | [rules/vue-typescript.md](rules/vue-typescript.md) |
| Objects and arrays | [rules/objects.md](rules/objects.md) |
| Objects inside a ternary | [rules/objects.md](rules/objects.md) |
<!-- laravel -->
| Laravel | the `laravel-style` skill |
<!-- /laravel -->

## How to apply

1. Find the kind of file you are writing and read its rule files
2. Open a file beside it and match it
3. Write the code
4. Run the formatter from [rules/formatting.md](rules/formatting.md) on the files you changed
