# XPagination

Moves through the pages of a list. XTable already includes it.

```vue
<script setup lang="ts">
import { XPagination } from '@/components/x/pagination';
</script>

<template>
    <XPagination :page="posts.current_page" :total="posts.total" :per-page="posts.per_page" @update:page="(page) => router.get('/posts', { page })" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model:page` | Starts at 1 |
| `total`, `per-page` | Number of items, and how many fit on a page (10) |
| `simple` | Arrows only. Phones always use this |
| `hide-summary`, `disabled` | Leave out "Showing 1–10 of 50", or lock it while loading |
