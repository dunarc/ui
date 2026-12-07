# XMoneyInput

An amount of money, stored as whole minor units so it never loses a cent.

```vue
<script setup lang="ts">
import { XMoneyInput } from '@/components/x/money-input';
</script>

<template>
    <XMoneyInput v-model="form.price" label="Price" />
    <XMoneyInput v-model="form.fee" label="Fee" currency="NGN" :error="errors.fee" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | Integer or `null`. $12.50 is `1250`. Currencies without decimals, such as XAF, use the amount itself |
| `currency` | Defaults to `region.currency` in `config.ts` |
| `symbol` | Replaces the currency's own symbol |
| `name` | Adds a hidden input with the minor units |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

- Store it in an integer column and validate with `['required', 'integer', 'min:0']`.
- Negative amounts are not supported. Use a separate type, such as credit or debit.
