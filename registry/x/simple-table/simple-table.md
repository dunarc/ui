# XSimpleTable

A short, fixed list in rows, such as the lines of an invoice.

```vue
<script setup lang="ts">
import { XMoney } from '@/components/x/money';
import { XSimpleTable } from '@/components/x/simple-table';

const columns = [{ key: 'name', label: 'Item' }, { key: 'total', label: 'Total', align: 'end' as const }];
</script>

<template>
    <XSimpleTable label="Invoice lines" :columns="columns" :rows="invoice.lines">
        <template #cell-total="{ row }"><XMoney :value="row.total" /></template>
        <template #footer><tr><td>Total</td><td class="text-right"><XMoney :value="invoice.total" /></td></tr></template>
    </XSimpleTable>
</template>
```

| Prop | Purpose |
| --- | --- |
| `columns` | `{ key, label, align?, class? }` |
| `rows`, `row-key` | Data, and the property that identifies a row (`id`) |
| `label` | Required. Read by screen readers |
| `empty-text` | Shown with no rows |

Slots: `cell-<key>` with `row` and `value`, and `footer`. It scrolls sideways on phones. For search, sorting, filters or paging use XTable.
