# XCommandPalette, XSearchTrigger

Search and jump to anything, with ⌘K or Ctrl K.

```vue
<script setup lang="ts">
import { FileText, Plus } from '@dunarc/icons';
import { XCommandPalette, XSearchTrigger, type XCommandItem } from '@/components/x/command';

const items: XCommandItem[] = [
    { value: 'invoices', label: 'Invoices', group: 'Pages', icon: FileText, href: '/invoices' },
    { value: 'new', label: 'New invoice', group: 'Actions', icon: Plus, keywords: 'create bill' },
];
</script>

<template>
    <XSearchTrigger @click="open = true" />
    <XCommandPalette v-model:open="open" :items="items" @select="run" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `items` | `{ value, label, description?, group?, icon?, href?, shortcut?, keywords?, disabled? }` |
| `remote`, `loading`, `v-model:query` | For results from the server. Watch the query and replace `items` |
| `shortcut` | The letter used with ⌘ or Ctrl (`k`), or `false` |
| `placeholder`, `empty-text` | Text |

An item with `href` opens that page. For the rest, handle `@select`. Add one palette per app, in the layout.

## Motion

The palette opens with a spring when motion is `full`, and the highlight glides between results as the pointer or the arrow keys move. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).
