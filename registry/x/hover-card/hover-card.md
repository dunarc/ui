# XHoverCard

A preview that appears when the pointer rests on a link.

```vue
<script setup lang="ts">
import { XHoverCard } from '@/components/x/hover-card';
import { XLink } from '@/components/x/link';
</script>

<template>
    <XHoverCard>
        <template #trigger><XLink href="/customers/12">Acme Ltd</XLink></template>
        Customer since 2024. 12 open invoices.
    </XHoverCard>
</template>
```

| Prop | Purpose |
| --- | --- |
| `side`, `align` | Where it opens |
| `delay` | Milliseconds before it opens (300) |

Phones cannot hover, so only show details that are also on the page the link opens. For a person use XPersonPreview.
