# XGridContainer

Equal columns that stack on phones.

```vue
<script setup lang="ts">
import { XGridContainer } from '@/components/x/grid-container';
</script>

<template>
    <XGridContainer :columns="3" column-gap="16px" row-gap="16px">
        <XKpiTile v-for="tile in tiles" :key="tile.label" v-bind="tile" />
    </XGridContainer>
</template>
```

| Prop | Purpose |
| --- | --- |
| `columns` | From 1024px wide. Default 2 |
| `tablet` | From 640px to 1023px. Default 2, or 1 when `columns` is 1 |
| `mobile` | Below 640px. Default 1 |
| `column-gap`, `row-gap` | Default `10px` |
