# XNumberTicker

A number whose digits roll to their new value. Commas, currency signs and other characters stay where they are.

```vue
<script setup lang="ts">
import { XNumberTicker } from '@/components/x/number-ticker';
</script>

<template>
    <XNumberTicker :value="orders" />
    <XNumberTicker :value="balance.formatted" />
</template>
```

It shows plain text until the value changes for the first time, so a long table of numbers costs nothing extra. XKpiTile, XMoney, XGauge and XNumberField already use it.

## Formatting

Give a number and the ticker formats it with `Intl.NumberFormat`. Pass `format` for percentages, decimals or a currency, and `locale` when the page is in another language.

```html
<XNumberTicker :value="0.734" :format="{ style: 'percent', maximumFractionDigits: 1 }" />
<XNumberTicker :value="1250.5" :format="{ style: 'currency', currency: 'NGN' }" locale="en-NG" />
```

Text that is already formatted, such as an amount from the backend, rolls as it is.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `value` | A number, or text that is already formatted, such as `$1,250.00` | Required |
| `format` | `Intl.NumberFormat` options, for a number | |
| `locale` | The language to format a number in | The browser's |
| `class` | Classes for the text | |

## Accessibility

Screen readers hear the whole new value once, not each digit as it rolls. The rolling digits are hidden from them.

## Motion

Each digit rolls with the spring of the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the number changes at once. To keep one number still, put it inside an element with `data-motion="none"`.
