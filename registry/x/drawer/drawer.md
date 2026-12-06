# XDrawer

A panel from the bottom of the screen that can be dragged closed. Made for phones.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
</script>

<template>
    <XDrawer v-model:open="open" title="Share">
        <template #trigger><XButton>Share</XButton></template>
        <ShareOptions />
    </XDrawer>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title`, `description` | `title` is required |
| `v-model:open` | Open or close it yourself |

Slots: `trigger`, `default` and `footer`.
