# XAlert

A message that stays on the page.

```vue
<script setup lang="ts">
import { XAlert } from '@/components/x/alert';
import { XButton } from '@/components/x/button';
</script>

<template>
    <XAlert tone="warning" title="Your trial ends on Friday">
        Add a card to keep your data.
        <template #actions><XButton size="sm">Add card</XButton></template>
    </XAlert>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title` | Short summary. The slot holds the detail |
| `tone` | `info`, `success`, `warning`, `danger`, `neutral` or `primary` |
| `icon` | Replaces the tone's icon |
| `dismissible`, `v-model:open` | Adds a close button |

For the result of an action, such as "Saved", use a toast.
