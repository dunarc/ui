---
name: {{skill}}
description: Build or change any UI in this project with the Dunarc UI components (XButton, XInput and the rest) and its flat design rules. Use for every Vue page, component, form, layout or styling task.
---

# Dunarc UI

Components live in `{{components}}`, one folder each. The project owns this code.

## Before writing UI

1. Look in `{{components}}` for what is installed.
2. Read the guide beside each component you will use: `{{components}}/<name>/<name>.md`.
3. If you need something that is not there, run `{{cli}} list`. If it is listed, run `{{cli}} add <name>`. This also installs the packages it needs.
4. If the library does not have it, build it in the project. See "Building a new component".

```ts
import { XButton } from '@/components/x/button';
```

## Design rules

- **Flat.** No shadows on cards, buttons, inputs or dialogs. Only menus and other floating panels use one: `shadow-menu`.
- **Tokens only.** Use `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary` and the status colours. Never write a hex value or a Tailwind palette colour such as `bg-blue-500`.
- **Coloured text** uses the readable version: `text-primary-ink`, `text-success-ink`, `text-warning-ink`, `text-destructive-ink` or `text-info-ink`. `bg-primary` always pairs with `text-primary-foreground`.
- **Sizes follow the theme.** Use `h-control`, `h-control-sm`, `px-control-x`, `size-control-icon` for an icon inside a control, `rounded-lg` and `rounded-card`. Never hard-code a control height such as `h-12`.
- **Brand changes** go in `{{theme}}`, never in a component. The app name, logo, link component, default loader, country and currency are in `{{components}}/config.ts`.
- **Mobile first.** Every screen works at 360px wide, then grows with `sm:`, `md:` and `lg:`.
- **Dark mode** comes from the tokens. If you need a `dark:` class, you are probably missing a token.
- **Icons** are from `@lucide/vue` with `:stroke-width="1.5"`.

## Using components

- Use an `X*` component wherever one exists. No raw `<button>`, `<input>` or `<select>` in pages.
- Never use `window.alert`, `window.confirm` or `window.prompt`. Use `useXConfirm` before anything that cannot be undone, and `useXToast` for the result of an action.
- Links are `XLink`. It uses the project's router, and plain links for other sites.
- Pages with data handle four states: loading, empty, error and filled.

| Need | Use |
| --- | --- |
| The frame of a dashboard, with menu and header | `sidebar` |
| A list with search, filters, sorting or pages | `table` |
| A short, fixed list | `simple-table` |
| Headline numbers | `kpi-tile`, `kpi-period-tile` |
| Change over time, comparison, share of a total | `chart` |
| A short form or question | `dialog` |
| A longer form, or details beside a list | `sheet` |
| Several steps in order | `wizard` |
| Amounts, dates and statuses | `money`, `date-time`, `status-badge` |
- Change one instance with props first, then `class`. For a project-wide change, edit the component or wrap it.

## Building a new component

Build it in the project, outside `{{components}}`. Do not add it to the shared library. When it would be useful in other projects, tell the user and let them decide.

- Name it `X{Name}.vue`, with `<script setup lang="ts">` before `<template>`.
- Build behaviour such as focus, keyboard and ARIA on a `reka-ui` primitive when one exists.
- Compose existing `X*` components. Form controls go inside `XField`.
- Accept a `class` prop and merge it last: `cn('x-name ...', props.class)`, with `cn` from `@/components/x/lib/utils`.
- Use `defineModel` for `v-model`, and `cva` when there are several variants.
- Reuse prop names: `severity`, `scheme`, `size`, `loading`, `disabled`, `label`, `hint`, `error`.

It is done when it works by keyboard, in light and dark, at 360px wide, and has an accessible name.
