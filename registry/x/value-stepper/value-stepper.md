# XValueStepper

Step through periods or items with the current one in the middle.

```vue
<script setup lang="ts">
import { XValueStepper } from '@/components/x/value-stepper';
</script>

<template>
    <XValueStepper value="December 2026" previous-label="Previous month" next-label="Next month" :next-disabled="isLatest" @previous="go(-1)" @next="go(1)" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `value` | Text in the middle |
| `previousLabel`, `nextLabel` | Read by screen readers |
| `previousDisabled`, `nextDisabled` | At either end |
| `@previous`, `@next` | You change the value |

The `previous` and `next` slots replace the icons. To edit a quantity, use XNumberField.
