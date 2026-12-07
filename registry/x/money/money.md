# XMoney

An amount of money, always written the same way.

```vue
<script setup lang="ts">
import { XMoney } from '@/components/x/money';
</script>

<template>
    <XMoney :value="invoice.total" />
    <XMoney :value="125000" currency="USD" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `value` | `{ minor, currency, formatted }` from the backend, or a number of minor units: `125000` is $1,250.00 |
| `currency` | For a plain number. Default is `region.currency` in `config.ts` |
| `compact` | `$1.3K`, with the full amount on hover |
| `empty` | Shown for `null`. Default `—` |

`formatMoney(minor, currency)` gives the text. To type an amount use XMoneyInput, which uses the same minor units.

## Laravel

Store amounts as whole minor units. In a resource:

```php
use App\Support\MoneyDisplay;

'total' => MoneyDisplay::fromMinor($this->total, 'USD'),
```

It needs PHP's `intl` extension.
