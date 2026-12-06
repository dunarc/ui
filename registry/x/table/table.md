# XTable, useXTable

A list of records with search, filters, sorting, paging and bulk actions. On phones each row shows its main column, and opens for the rest.

```vue
<script setup lang="ts">
import { XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XMoney } from '@/components/x/money';
import { XStatusBadge } from '@/components/x/status-badge';
import { useXTable, XTable, XTableRowMenu } from '@/components/x/table';

const props = defineProps<{ invoices: Invoice[]; statuses: { value: string; label: string }[] }>();

const table = useXTable<Invoice>({
    id: 'invoices',
    columns: [
        { key: 'number', label: 'Invoice', sortable: true, hideable: false },
        { key: 'status', label: 'Status', width: '9rem' },
        { key: 'total', label: 'Total', align: 'end', sortable: true },
    ],
    filters: [
        { key: 'status', label: 'Status', type: 'checkbox', options: props.statuses },
        { key: 'issued_at', label: 'Issued', type: 'date' },
    ],
    selectable: true,
    rowHref: (invoice) => `/invoices/${invoice.id}`,
});
</script>

<template>
    <XTable :table="table" :rows="invoices" title="Invoices" item-label="invoices">
        <template #cell-status="{ row }"><XStatusBadge size="sm" :status="row.status" /></template>
        <template #cell-total="{ row }"><XMoney :value="row.total" /></template>
        <template #row-actions="{ row }">
            <XTableRowMenu :label="`Actions for ${row.number}`"><XDropdownMenuItem @select="send(row)">Send</XDropdownMenuItem></XTableRowMenu>
        </template>
        <template #bulk-actions="{ ids, clear }"><XButton size="sm" @click="sendAll(ids).then(clear)">Send all</XButton></template>
    </XTable>
</template>
```

## Options

| Option | Purpose |
| --- | --- |
| `id` | Required. Hidden columns are remembered under it |
| `columns` | `{ key, label, width?, align?, sortable?, hideable?, mobile?, accessor?, format? }` |
| `filters` | `{ key, label, type, options }`. One choice: `select`, `pills`. Several: `multiselect`, `checkbox`, `swatch`. Dates: `date`, with `presets` |
| `search` | `{ placeholder, keys }`, or `false` |
| `sort` | Starting order: `{ key, direction }` |
| `pagination` | `{ perPage, perPageOptions, style }`, or `false`. Styles: `pages`, `simple`, `load-more` |
| `selectable`, `expandable` | Checkboxes, and the `row-detail` slot |
| `rowHref` | Makes each row open a page. For a sheet instead, set `clickable` and handle `@row-click` |
| `groupBy` | `{ by, label?, order? }` |
| `mobileKey` | Main column on phones. Default is the first |

Component props: `table`, `rows`, `meta`, `title`, `item-label`, `loading`, `empty-title`, `empty-description`, `empty-icon`. Slots: `cell-<key>` (`row`, `value`, `text`), `row-actions`, `row-detail`, `bulk-actions`, `mobile-card`, `empty`, `group-footer`, `toolbar`, `footer`.

With `rowHref` or `clickable`, the main column is inside a link, so keep other links and buttons out of its cell. XPersonPreview needs `plain` there.

Money, status and date payloads from the backend sort, filter and search correctly on their own.

## Server mode

For more than a few hundred rows, let Laravel do the work. Add these options, and pass the paginator as `meta`:

```ts
const table = useXTable<Invoice>({
    // columns and filters as above
    query: props.query,
    onQuery: (query, visit) => router.get('/invoices', query, { ...visit, only: ['invoices', 'query'] }),
});
```

```vue
<XTable :table="table" :rows="invoices.data" :meta="invoices.meta" />
```

```php
$sort = in_array($request->query('sort'), ['number', 'total'], true) ? $request->query('sort') : 'id';

return Inertia::render('invoices/Index', [
    'query' => $request->query(),
    'invoices' => InvoiceResource::collection(
        Invoice::query()
            ->when($request->string('search')->value(), fn ($query, $search) => $query->whereLike('number', "%{$search}%"))
            ->when($request->array('status'), fn ($query, $statuses) => $query->whereIn('status', $statuses))
            ->when($request->date('issued_at_from'), fn ($query, $date) => $query->where('issued_at', '>=', $date->startOfDay()))
            ->when($request->date('issued_at_to'), fn ($query, $date) => $query->where('issued_at', '<=', $date->endOfDay()))
            ->orderBy($sort, $request->query('direction') === 'asc' ? 'asc' : 'desc')
            ->paginate(min($request->integer('per_page', 10), 50)),
    ),
]);
```

Parameters sent: `search`, `sort`, `direction`, `page`, `per_page`, one per filter (an array when several can be chosen), and `<key>_preset`, `<key>_from`, `<key>_to` for dates. `countFilters: (query) => Promise<number>` puts a live count on the filter button. `load-more` in server mode needs `Inertia::merge`.
