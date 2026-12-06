# XBadge

A small label or count.

```vue
<script setup lang="ts">
import { XBadge } from '@/components/x/badge';
</script>

<template>
    <XBadge>Draft</XBadge>
    <XBadge tone="danger" variant="solid">3</XBadge>
</template>
```

| Prop | Purpose |
| --- | --- |
| `tone` | `neutral`, `primary`, `success`, `warning`, `danger` or `info` |
| `variant` | `soft`, `solid` or `outline` |

For a record's status use XStatusBadge, which adds an icon. For something the user can remove use XChip.
