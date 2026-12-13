# XDropdownMenu

A button that opens a list of actions.

```vue
<script setup lang="ts">
import { Pencil, Trash } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuSeparator } from '@/components/x/dropdown-menu';
</script>

<template>
    <XDropdownMenu>
        <template #trigger><XButton severity="secondary">Actions</XButton></template>
        <XDropdownMenuItem :icon="Pencil" href="/invoices/12/edit">Edit</XDropdownMenuItem>
        <XDropdownMenuSeparator />
        <XDropdownMenuItem :icon="Trash" danger @select="remove">Delete</XDropdownMenuItem>
    </XDropdownMenu>
</template>
```

| Component | Use |
| --- | --- |
| `XDropdownMenu` | `side`, `align`, `v-model:open`, and a `trigger` slot |
| `XDropdownMenuItem` | `icon`, `href`, `external` for a new tab, `danger`, `disabled`, `shortcut`, `@select` |
| `XDropdownMenuCheckbox` | On or off with `v-model`. The menu stays open |
| `XDropdownMenuRadio` | One of several `options`, with `v-model` |
| `XDropdownMenuSub` | A nested menu, with `label` and `icon` |
| `XDropdownMenuLabel`, `XDropdownMenuSeparator` | Headings and lines |

Ask before deleting, with useXConfirm. To choose a form value use XSelect.

## Motion

The menu grows from its button, and the highlight glides between items as the pointer or the arrow keys move. Under a delete item it turns red. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).
