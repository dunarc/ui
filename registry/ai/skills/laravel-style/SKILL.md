---
name: laravel-style
description: This project's Laravel code style. Covers controllers and Inertia pages, Actions, Form Requests, enums, models, migrations, Artisan commands, Pint and tests. Use whenever you write or review PHP in this project, together with the coding-style skill.
---

# Laravel code style

These are this project's own rules for PHP, and the team edits them as the project grows. {{cli}} wrote the first version and never changes it again. The `coding-style` skill holds the rules for every file, such as indentation, and this one adds the backend.

This is an Inertia application, so pages get their data from controllers, not from a JSON API.

## Consistency first

Before you write a file, open one beside it in the same folder and match what it does. These rules are defaults for new code. Where existing code deliberately does something else, follow it.

## What to read for the task

Read the rule file for every kind of file you touch, before you write it. A change that spans several kinds reads several files.

### Every PHP file

1. Read [rules/arrays.md](rules/arrays.md), because almost every PHP file builds arrays
2. Read [rules/chains.md](rules/chains.md), because a query is a chain of calls
3. Read [rules/formatting.md](rules/formatting.md) for Pint and the PHP style

### Controllers (`app/Http/Controllers`)

1. Read [rules/controllers.md](rules/controllers.md)
2. Read [rules/form-requests.md](rules/form-requests.md) and [rules/actions.md](rules/actions.md), because a controller only accepts the one and calls the other
3. Read [rules/enums.md](rules/enums.md) if the page gets an enum

### Actions (`app/Actions`)

1. Read [rules/actions.md](rules/actions.md)
2. Read [rules/models.md](rules/models.md) if the Action creates or changes a model

### Form Requests (`app/Http/Requests`)

1. Read [rules/form-requests.md](rules/form-requests.md)
2. Read [rules/enums.md](rules/enums.md) if a value comes from a fixed list

### Enums (`app/Enums`)

1. Read [rules/enums.md](rules/enums.md)

### Models, factories and migrations

1. Read [rules/models.md](rules/models.md)
2. Read [rules/enums.md](rules/enums.md) if a column holds an enum

### Artisan commands

1. Read [rules/commands.md](rules/commands.md)
2. Read [rules/actions.md](rules/actions.md), because the command calls an Action for the real work

### Tests

1. Read [rules/testing.md](rules/testing.md)

## Quick reference

| Topic | File |
| --- | --- |
| Pint, PHP style, static analysis | [rules/formatting.md](rules/formatting.md) |
| Arrays, lookups and `match` | [rules/arrays.md](rules/arrays.md) |
| Ternaries | [rules/arrays.md](rules/arrays.md) |
| Method chains | [rules/chains.md](rules/chains.md) |
| Controllers and Inertia pages | [rules/controllers.md](rules/controllers.md) |
| Actions | [rules/actions.md](rules/actions.md) |
| Form Requests | [rules/form-requests.md](rules/form-requests.md) |
| Enums | [rules/enums.md](rules/enums.md) |
| Models and migrations | [rules/models.md](rules/models.md) |
| Artisan commands | [rules/commands.md](rules/commands.md) |
| Tests | [rules/testing.md](rules/testing.md) |

## How to apply

1. Find the kind of file you are writing and read its rule files
2. Open a file beside it and match it
3. Write the code
4. Run Pint, as [rules/formatting.md](rules/formatting.md) says
5. Run the narrowest tests, as [rules/testing.md](rules/testing.md) says
