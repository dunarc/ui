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
| `hint` | Read by screen readers on the trigger, such as "Press Down arrow to reach the links" |
| `v-model:open` | Whether it is open, for fetching its content when it opens |
| `class` | Such as `w-92` for a wider card |

The card opens when the pointer rests on the trigger or when the trigger gets keyboard focus. When the card holds links or buttons, Down arrow on the trigger moves focus into it, Tab moves through them and then on through the page, and Escape goes back to the trigger. Pass a `hint` so screen reader users know.

Phones cannot hover, so only show details that are also on the page the link opens. For a person use XPersonPreview. For a few words of help use `v-tooltip` from `tooltip`.
