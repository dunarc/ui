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
| `bars` | Small bars under the value, oldest first, such as the last 12 months |
| `variant` | `hero` fills the tile with the brand colour. Use one per row. `inset` sits inside a card, on the page colour without a border |
| `value-first` | Puts the number above the label |
| `tone` | Colours the number: `success`, `warning`, `danger`, `info` or `primary` |
| `icon`, `loading`, `empty` | Icon, loading state, and text for no value |

For a tile with its own period menu use XKpiPeriodTile.

## Small tiles in a card

Inside a card, `variant="inset"` drops the border and takes the page colour, and `value-first` puts the number above its label, so a row of counts reads as "14 Comments":

```vue
<script setup lang="ts">
import { XKpiTile } from '@/components/x/kpi-tile';
</script>

<template>
    <section class="flex w-full max-w-xs flex-col gap-3 rounded-card border border-card-border bg-card p-4">
        <h2 class="text-[0.8125rem] font-medium text-muted-foreground">This week</h2>
        <div class="grid grid-cols-2 gap-2.5">
            <XKpiTile variant="inset" value-first label="Comments" :value="14" />
            <XKpiTile variant="inset" value-first label="Changes" :value="23" />
            <XKpiTile variant="inset" value-first label="Files added" :value="9" />
            <XKpiTile variant="inset" value-first label="Projects done" :value="2" tone="success" />
        </div>
    </section>
</template>
```

## Motion

When the value changes, its digits roll to the new number with XNumberTicker. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one tile still, put it inside an element with `data-motion="none"`.
