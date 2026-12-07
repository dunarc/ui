# XTooltip

A short explanation on hover or keyboard focus.

```vue
<script setup lang="ts">
import { Copy } from '@lucide/vue';
import { XButton } from '@/components/x/button';
import { XTooltip } from '@/components/x/tooltip';
</script>

<template>
    <XTooltip text="Copy link">
        <XButton icon severity="neutral" scheme="ghost" aria-label="Copy link"><Copy class="size-4" :stroke-width="1.5" /></XButton>
    </XTooltip>
</template>
```

| Prop | Purpose |
| --- | --- |
| `text` | Required |
| `side`, `delay` | Where and when it opens |
| `disabled` | Turns it off |

The slot takes one button or link. The `trailing` slot adds a shortcut after the text: `<template #trailing><XKbd>S</XKbd></template>`. Phones do not show tooltips, so an icon button still needs its `aria-label`, and nothing important can live only here.
