# XChip

A rounded tag for a choice or a filter, which can be removed.

```vue
<script setup lang="ts">
import { XChip } from '@/components/x/chip';
</script>

<template>
    <XChip v-for="tag in tags" :key="tag.id" :label="tag.name" removable @remove="remove(tag)" />
    <XChip label="Ada Lovelace" :image="user.photo_url" outline />
</template>
```

| Prop | Purpose |
| --- | --- |
| `label` | Required. Also names the remove button |
| `tone`, `outline` | `neutral`, `primary`, `success`, `warning`, `danger` or `info` |
| `removable`, `disabled` | Shows the remove button. Listen for `@remove` |
| `image` | A small round picture. Or use the `icon` slot |

## Motion

The remove button springs a little when pressed. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion.
