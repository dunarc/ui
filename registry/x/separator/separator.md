# XSeparator

A thin line, with optional text in the middle.

```vue
<script setup lang="ts">
import { XSeparator } from '@/components/x/separator';
</script>

<template>
    <XSeparator />
    <XSeparator label="or" />
    <div class="flex gap-3">Draft<XSeparator orientation="vertical" />6 Dec, 2026</div>
</template>
```

| Prop | Purpose |
| --- | --- |
| `label` | Text in the middle, such as "or" between two ways to sign in |
| `orientation` | `horizontal` or `vertical` |
