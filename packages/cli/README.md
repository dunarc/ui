# DunarcUI

Vue components you add to your project and own. They are flat, accessible and easy to theme, built on Reka UI and Tailwind CSS 4, and made for Laravel, Vite, Nuxt and Astro.

## Start a new project

```bash
npx dunarc create my-app
```

It asks which framework to use, then sets up the theme and components.

## Add it to an existing project

```bash
npx dunarc init
npx dunarc add button input table
```

`init` adds the theme, your project defaults and guidelines for AI tools. `add` copies the components into your project, with everything they need.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
</script>

<template>
    <XButton>Save changes</XButton>
</template>
```

## Stay up to date

```bash
npx dunarc update
npx dunarc diff
```

`update` brings in the latest version of your components and keeps your edits. `diff` shows library changes that your edited files do not have yet.

## Coding agents

```bash
npx dunarc mcp init
```

This adds the DunarcUI MCP server to Claude Code, Cursor, VS Code or Codex, so your agent can search the components and read their guides. See [MCP server](https://ui.dunarc.com/docs/mcp).

## Documentation

Every component, with live examples, is at [ui.dunarc.com](https://ui.dunarc.com).

## License

MIT
