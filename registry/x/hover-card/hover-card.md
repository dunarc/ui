# XHoverCard

A preview that appears when the pointer rests on a link.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XHoverCard } from '@/components/x/hover-card';
import { XLink } from '@/components/x/link';
</script>

<template>
    <XHoverCard>
        <template #trigger><XLink href="/customers/12">Acme Ltd</XLink></template>
        <p class="text-base font-semibold">Acme Ltd</p>
        <p class="text-muted-foreground">Customer since 2024</p>
        <XButton as-child block size="sm" severity="secondary" class="mt-4"><XLink href="/customers/12">View customer</XLink></XButton>
    </XHoverCard>
</template>
```

| Prop | Purpose |
| --- | --- |
| `side`, `align` | Where it opens |
| `delay` | Milliseconds before it opens (300) |
| `class` | Such as `w-92` for a wider card |

Phones cannot hover, so only show details that are also on the page the link opens. For a person use XPersonPreview. For a few words of help use `v-tooltip` from `tooltip`.
