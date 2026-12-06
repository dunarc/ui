# XNumberField

A quantity with minus and plus buttons.

```vue
<script setup lang="ts">
import { XNumberField } from '@/components/x/number-field';
</script>

<template>
    <XNumberField v-model="quantity" label="Quantity" :min="1" :max="99" />
    <XNumberField v-model="discount" label="Discount" :step="0.05" :format="{ style: 'percent' }" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | Number, or `null` when empty |
| `min`, `max`, `step` | Limits are applied on blur |
| `format` | `Intl.NumberFormat` options. Percent stores 0.15 for 15% |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

- Money goes in XMoneyInput.
- Codes, years and account numbers are text: use XInput with `inputmode="numeric"`.
