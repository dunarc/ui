# XKpiTile

One headline number on a dashboard.

```vue
<script setup lang="ts">
import { Wallet } from '@dunarc/icons';
import { XKpiTile } from '@/components/x/kpi-tile';
</script>

<template>
    <XKpiTile label="Revenue" value="$12,480" :icon="Wallet" :trend="{ direction: 'up', label: '12% from last month' }" />
    <XKpiTile label="Refunds" :value="3" :trend="{ direction: 'up', label: '2 more', good: false }" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `label`, `value`, `hint` | The text. `value` also takes money from `MoneyDisplay`. There are `label`, `value` and `footer` slots too |
| `trend` | `{ direction: 'up', 'down' or 'flat', label, good? }`. Set `good` when up is bad |
| `variant` | `hero` fills the tile with the brand colour. Use one per row |
| `icon`, `loading`, `empty` | Icon, loading state, and text for no value |

For a tile with its own period menu use XKpiPeriodTile.

## Motion

When the value changes, its digits roll to the new number with XNumberTicker. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one tile still, put it inside an element with `data-motion="none"`.
