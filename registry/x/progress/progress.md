# XProgress

How far along something is.

```vue
<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <XProgress :value="64" label="Uploading contract.pdf" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `value`, `max` | Default `max` is 100 |
| `tone` | `primary`, `success` or `danger` |
| `size` | `sm` or `md` |
| `variant` | `bar`, or `ring` for a circle beside a figure |
| `active` | A moving shine while work is running |
| `label` | Required. Read by screen readers |

When you do not know how long it will take, use XLoader.

## Ring

`variant="ring"` draws a circle that fills as the value grows, for a tile or a summary beside a figure. `size` makes it 2rem or 3rem across, and anything in the default slot sits in the middle.

```vue
<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <div class="flex items-center gap-3.5">
        <XProgress variant="ring" :value="72" label="Brand refresh, done" />
        <span class="flex flex-col gap-0.5">
            <span class="text-xs text-muted-foreground">Progress</span>
            <span class="font-mono text-xl font-medium">72%</span>
        </span>
    </div>
</template>
```

## Motion

The bar moves smoothly to its new value. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one bar still, put it inside an element with `data-motion="none"`.
