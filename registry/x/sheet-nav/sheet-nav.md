# XSheetNav

Section navigation for phones: a button with the current section, which opens the rest in a bottom sheet.

```vue
<script setup lang="ts">
import { XSheetNav } from '@/components/x/sheet-nav';
import { XTabs } from '@/components/x/tabs';
</script>

<template>
    <XSheetNav v-model="tab" class="md:hidden" title="Settings" :items="items" />
    <XTabs v-model="tab" list-class="hidden md:flex" label="Settings" :items="items" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `items` | `{ value, label, icon?, href? }`. With `href`, choosing opens that page |
| `v-model` | The current value |
| `title`, `hint` | Title of the sheet, and the small line on the button |
