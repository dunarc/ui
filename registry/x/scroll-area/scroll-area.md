# XScrollArea

A box that scrolls, with a slim scrollbar that looks the same in every browser.

```vue
<script setup lang="ts">
import { XScrollArea } from '@/components/x/scroll-area';
</script>

<template>
    <XScrollArea label="Activity" class="h-72"><ActivityList /></XScrollArea>
</template>
```

| Prop | Purpose |
| --- | --- |
| `label` | Required. Names the area for screen readers |
| `orientation` | `vertical`, `horizontal` or `both` |
| `class` | Set the height here |
