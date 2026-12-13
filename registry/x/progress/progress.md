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
| `active` | A moving shine while work is running |
| `label` | Required. Read by screen readers |

When you do not know how long it will take, use XLoader.

## Motion

The bar moves smoothly to its new value. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one bar still, put it inside an element with `data-motion="none"`.
