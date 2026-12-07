# XBottomSheet

A panel from the bottom of the screen that can be dragged closed. It fills the screen from side to side, with its content centred.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XBottomSheet } from '@/components/x/bottom-sheet';
</script>

<template>
    <XBottomSheet v-model:open="open" title="Share">
        <template #trigger><XButton>Share</XButton></template>
        <ShareOptions />
    </XBottomSheet>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title`, `description` | `title` is required |
| `size` | Width of the content: `sm` (default), `md`, `lg` or `full` |
| `v-model:open` | Open or close it yourself |

Slots: `trigger`, `default` and `footer`.

For a panel from the side use XDrawer.
