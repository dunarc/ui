# XBreadcrumb

Where this page sits, with links back up. Phones show the last two.

```vue
<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';
</script>

<template>
    <XBreadcrumb :items="[{ title: 'Customers', href: '/customers' }, { title: 'Acme Ltd' }]" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `items` | `{ title, href? }`. The last one is the current page |
