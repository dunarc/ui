# XLineChart, XBarChart, XDonutChart

Charts in the system's colours, with tooltips, and the same numbers as a table for screen readers.

```vue
<script setup lang="ts">
import { XCard } from '@/components/x/card';
import { XBarChart, XDonutChart, XLineChart } from '@/components/x/chart';
import { formatMoney } from '@/components/x/money';

const months = [{ month: 'Oct', paid: 420000, due: 90000 }, { month: 'Nov', paid: 510000, due: 60000 }];
</script>

<template>
    <XCard title="Revenue"><XLineChart area label="Revenue by month" x="month" :data="months" :series="[{ key: 'paid', label: 'Paid' }]" :format="formatMoney" :format-axis="(value) => formatMoney(value, undefined, true)" /></XCard>
    <XCard title="Invoices"><XBarChart stacked label="Invoices by month" x="month" :data="months" :series="[{ key: 'paid', label: 'Paid' }, { key: 'due', label: 'Due' }]" /></XCard>
    <XCard title="Sources"><XDonutChart label="Customers by source" :items="[{ label: 'Search', value: 60 }, { label: 'Referral', value: 25 }]" /></XCard>
</template>
```

| Prop | Purpose |
| --- | --- |
| `data`, `x`, `series` | Rows, the property for the bottom labels, and `{ key, label, color? }` for each line or bar |
| `label` | Required. Says what the chart shows |
| `area`, `stacked` | Fill under a line. One bar split into parts |
| `format`, `format-axis` | Write the numbers, in the tooltip and on the axis |
| `height` | Pixels. Default 240 |
| `selectable`, `v-model:selected` | People pick a point, and it keeps its card. See Picking a point |
| `title-key`, `note` | With `selectable`: a longer title for the card, and small text after its number |
| `items`, `max`, `size` | XDonutChart only. `{ label, value, color? }`. Beyond `max` (6) the rest become "Other" |

Use a line for a trend, such as revenue or a balance. Use bars for counts per month and to compare amounts, and a donut for parts of a whole, six at most. Never use two scales on one chart: make two charts. One series uses `--chart`, which is the brand colour unless you change it. Several use `--chart-1` to `--chart-8`. Set them all in `theme.css`. When there is no data, use XEmptyOverlay. While loading, use XSkeleton.

## Picking a point

A chart that people read one month at a time can keep the card of one point open. With `selectable`, each point is a button: click a month, or move with the arrow keys. The newest is picked at first, and `v-model:selected` has its number, counted from the oldest, for anything around the chart that follows it.

```vue
<script setup lang="ts">
import { XLineChart } from '@/components/x/chart';

const months = [{ month: 'Oct', full: 'October 2026', revenue: 42600 }, { month: 'Nov', full: 'November 2026', revenue: 45500 }, { month: 'Dec', full: 'December 2026', revenue: 48320 }];

/** "+6.2%" from the month before. */
function change(row: { revenue: number }, index: number): string {
    const before = months[index - 1]?.revenue;

    return before ? `+${(((row.revenue - before) / before) * 100).toFixed(1)}%` : 'first month';
}
</script>

<template>
    <XLineChart area selectable label="Revenue by month" x="month" title-key="full" :data="months" :series="[{ key: 'revenue', label: 'Revenue' }]" :note="change" />
</template>
```
