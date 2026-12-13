# XPopover

A small panel beside a button, for a few settings or extra detail.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XPopover } from '@/components/x/popover';
</script>

<template>
    <XPopover label="Rename">
        <template #trigger><XButton severity="secondary">Rename</XButton></template>
        <template #default="{ close }"><RenameForm @saved="close" /></template>
    </XPopover>
</template>
```

| Prop | Purpose |
| --- | --- |
| `label` | Required. Names the panel for screen readers |
| `side`, `align` | Where it opens |
| `v-model:open` | Open or close it yourself |

For a list of actions use XDropdownMenu. For a list to choose from use XSelect.

## Motion

It grows from its button. With `motion: 'none'` it only fades. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).
