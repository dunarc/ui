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

## Codes and account numbers

Years, codes and account numbers look like numbers, but nobody adds one to them, and a leading zero would get lost. Use XInput and ask for the number keyboard:

```html
<XInput v-model="account" label="Account number" inputmode="numeric" />
```

For prices, use XMoneyInput.

## Motion

While the + and − buttons change the value, its digits roll to the new number. Typing shows the field as usual at once. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one field still, put it inside an element with `data-motion="none"`.
