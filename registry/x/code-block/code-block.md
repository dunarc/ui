# XCode, XInlineCode

Code with colours, a file name, line numbers and a copy button. Also terminal commands, changes to a file, and code inside a sentence.

```vue
<script setup lang="ts">
import { XCode, XInlineCode } from '@/components/x/code-block';

const source = `export const total = (items: Item[]) =>
    items.reduce((sum, item) => sum + item.price, 0);`;
const files = [
    { filename: 'Total.vue', code: '<XMoney :value="total(items)" />' },
    { filename: 'total.ts', code: source },
];
const change = `  radius: 8,
- brand: '#000000',
+ brand: '#e5322d',`;
</script>

<template>
    <XCode filename="total.ts" highlight="2" :code="source" />
    <XCode :files="files" />
    <XCode terminal code="npx dunarc add drawer" />
    <XCode diff filename="theme.ts" :code="change" />
    <p>Run <XInlineCode>npx dunarc init</XInlineCode> once.</p>
</template>
```

| Prop | Purpose |
| --- | --- |
| `code` | The text to show |
| `files` | Several files with a tab each, in place of `code`. Each has `filename`, `code`, and optional `lang` and `highlight` |
| `lang` | `vue`, `ts`, `js`, `php`, `blade`, `bash`, `json`, `css`, `html`, `sql`, `yaml` or `md`. Without it, the file name's ending is used |
| `filename` | Shown in the header |
| `highlight` | Lines to mark, such as `4` or `4-6,9` |
| `diff` | Colours lines that start with `+` or `-`. Copying leaves out the removed lines |
| `terminal` | Command style. `npm` and `npx` commands get tabs for npm, pnpm, yarn and bun, and the choice is remembered. Set `filename` to show a title instead |
| `line-numbers` | On by default. Turn off with `:line-numbers="false"` |
| `collapse` | Lines to show before a "Show all" button |
| `plain` | Only the lines, with no box, header or copy button |

To show what a command printed, start each command with `$ `. The other lines turn grey and are not copied.

Colours come from the project theme. Each language downloads the first time it is shown; add more in `highlight.ts`.
