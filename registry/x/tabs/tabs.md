# XTabs

Sections of one page, shown one at a time.

```vue
<script setup lang="ts">
import { XTabs } from '@/components/x/tabs';

const items = [{ value: 'details', label: 'Details' }, { value: 'files', label: 'Files', count: 3 }];
</script>

<template>
    <XTabs v-model="tab" :items="items" label="Customer" variant="underline">
        <template #details><CustomerDetails /></template>
        <template #files><CustomerFiles /></template>
    </XTabs>
</template>
```

| Prop | Purpose |
| --- | --- |
| `items` | `{ value, label, icon?, count?, disabled? }`. Each gets a slot named after its value |
| `label` | Required. Names the row for screen readers |
| `variant` | `pill`, `underline` or `ghost` |
| `block` | Tabs share the full width |
| `list-class` | Classes for the row |

The row scrolls sideways on phones. With more than about four tabs, hide it there with `list-class="hidden md:flex"` and use XSheetNav. To filter a list use XSelectButton.
