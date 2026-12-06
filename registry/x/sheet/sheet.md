# XSheet

A panel that slides in from the side, for filters, details or a form that keeps the page in view.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XSheet } from '@/components/x/sheet';
</script>

<template>
    <XSheet v-model:open="open" title="Edit customer">
        <template #trigger><XButton>Edit</XButton></template>
        <CustomerForm />
        <template #footer><XButton severity="secondary" @click="open = false">Cancel</XButton><XButton>Save</XButton></template>
    </XSheet>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title`, `description` | `title` is required |
| `side` | `right` or `left` |
| `size` | `sm`, `md` or `lg` |
| `persistent` | Only your buttons can close it |

For a short question use XDialog. For a panel from the bottom on phones use XDrawer.
