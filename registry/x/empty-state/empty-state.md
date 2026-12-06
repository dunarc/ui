# XEmptyState

Shown where a list or a page has nothing yet.

```vue
<script setup lang="ts">
import { Users } from '@lucide/vue';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <XEmptyState :icon="Users" title="No customers yet" description="Add your first customer to start sending invoices.">
        <template #action><XButton>Add customer</XButton></template>
    </XEmptyState>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title`, `description`, `eyebrow` | What is missing, and what to do about it |
| `icon` | A Lucide icon |
| `variant` | `default`, `compact`, `panel`, `widget` or `fill` |
| `align` | `center` or `start` |

For an empty chart or dashboard card, use XEmptyOverlay.
