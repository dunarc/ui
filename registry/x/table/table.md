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
| `accessor`, `format` | `(row) => value` when it is not at `row[key]`, and `(value, row) => text` to write it |
| `hideable`, `mobile` | `false` keeps the column out of the show and hide menu, or out of the details on phones |
| `filters` | `{ key, label, type, options, icon }`. Options are `{ value, label, count, color }`. One choice: `select`, `pills`. Several: `multiselect`, `checkbox`, `swatch`. Dates: `date`, with `presets` from `today`, `last-7-days`, `last-30-days`, `this-week`, `last-week`, `this-month`, `last-month`, `this-year`, `last-year`, `custom` |
| `search` | `{ placeholder, keys }`, or `false` |
| `sort` | Starting order: `{ key, direction }`. Phones get a Sort menu, because they have no column headings |
| `pagination` | `{ perPage, perPageOptions, style }`, or `false`. Styles: `pages`, `simple`, `load-more` |
| `selectable`, `expandable` | Checkboxes, and the `row-detail` slot |
| `rowHref` | Makes each row open a page. For a drawer instead, set `clickable` and handle `@row-click` |
| `groupBy` | `{ by, label?, order? }` |
| `mobileKey` | Main column on phones. Default is the first |

Component props: `table`, `rows`, `meta`, `title`, `item-label`, `loading`, `empty-title`, `empty-description`, `empty-icon`, `selection-bar`, `filter-chips`, `hide-toolbar`. Slots: `cell-<key>` (`row`, `value`, `text`), `row-actions`, `row-detail`, `bulk-actions`, `mobile-card`, `empty`, `group-footer`, `toolbar`, `footer`.

With `selection-bar`, the bulk actions float at the bottom of the window in an [XSelectionBar](/components/selection-bar) instead of the strip above the rows. Use XSelectionBarAction for them there. `table.selectionBar` in `config.ts` turns it on for every table.

With `filter-chips`, the filters show as [XFilterChips](/components/filter-chips) beside the search and change as they are picked, instead of the Filters button and its panel. A filter's `icon`, and an option's `color`, show in the chips. `table.filterChips` in `config.ts` turns it on for every table.

`hide-toolbar` leaves out the row above the table, for a page that draws its own search and filters. Bind them to `table.filterValues` and `table.setFilters`.

Put an "Add" button in the page heading, not in the table. Use `toolbar` for extra controls beside the filters.

On phones only the main column shows until a row is opened. Give it a second line with what matters most:

```vue
<template #cell-number="{ row }">
    <span class="font-medium">{{ row.number }}</span>
    <span class="mt-1 flex items-center gap-2 text-muted-foreground lg:hidden"><XStatusBadge size="sm" :status="row.status" /><XMoney :value="row.total" /></span>
</template>
```

`useXTable` returns the state too: `search`, `filterValues`, `sort`, `page`, `selectedIds`, `loading`, and `setSearch`, `setFilters`, `setSort`, `setPage`, `clear`, `clearSelection`, `refresh`.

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
$sort = in_array($request->query('sort'), ['number', 'total'], true) ? $request->query('sort') : 'issued_at';
$direction = $request->query('direction') === 'asc' ? 'asc' : 'desc';
// Null when the address has no date, or a broken one.
$day = fn (string $key) => rescue(fn () => $request->date($key, 'Y-m-d'), report: false);

return Inertia::render('invoices/Index', [
    'query' => $request->query(),
    'invoices' => InvoiceResource::collection(
        Invoice::query()
            ->when($request->string('search')->value(), fn ($query, $search) => $query->whereLike('number', "%{$search}%"))
            ->when($request->array('status'), fn ($query, $statuses) => $query->whereIn('status', $statuses))
            ->when($day('issued_at_from'), fn ($query, $date) => $query->where('issued_at', '>=', $date->startOfDay()))
            ->when($day('issued_at_to'), fn ($query, $date) => $query->where('issued_at', '<=', $date->endOfDay()))
            ->orderBy($sort, $direction)
            ->orderBy('id', $direction) // Keeps equal rows in one order from page to page.
            ->paginate(max(1, min($request->integer('per_page', 10), 50))),
    ),
]);
```

The first load comes with the page, and a failed reload keeps the rows. See `toast.md` for the message to show then.

Parameters sent: `search`, `sort`, `direction`, `page`, `per_page`, one per filter (an array when several can be chosen), and `<key>_preset`, `<key>_from`, `<key>_to` for dates. `countFilters: (query) => Promise<number>` puts a live count on the filter button. `load-more` in server mode needs `Inertia::merge`.
