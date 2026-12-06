# XSkeleton

A grey placeholder in the shape of content that is loading.

```vue
<script setup lang="ts">
import { XSkeleton } from '@/components/x/skeleton';
</script>

<template>
    <div v-if="!user" class="flex items-center gap-3"><XSkeleton shape="circle" /><XSkeleton class="w-40" /></div>
</template>
```

| Prop | Purpose |
| --- | --- |
| `shape` | `line`, `block` or `circle` |
| `still` | No shimmer |
| `class` | Set the width and height to match the real content |

Screen readers skip it, so put `aria-busy="true"` on the region that is loading. For an action that is running, use XLoader.
