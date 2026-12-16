# XFilterChips

Filters as chips that say what they hold, such as "Status is any of On track, At risk". Press a chip's value to change it, its cross to remove it, and Filter to add another.

```vue
<script setup lang="ts">
import { CircleDot, User } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import { XFilterChips, type XFilter, type XFilterValues } from '@/components/x/filter-chips';

const props = defineProps<{ filters: XFilterValues; owners: { id: number; name: string }[] }>();

const filters: XFilter[] = [
    {
        key: 'status',
        label: 'Status',
        icon: CircleDot,
        type: 'multiselect',
        options: [
            { value: 'planned', label: 'Planned', color: 'var(--info)' },
            { value: 'on-track', label: 'On track', color: 'var(--success)' },
            { value: 'at-risk', label: 'At risk', color: 'var(--warning)' },
        ],
    },
    { key: 'owner', label: 'Owner', icon: User, type: 'select', options: props.owners.map((owner) => ({ value: owner.id, label: owner.name })) },
    { key: 'updated', label: 'Updated', type: 'date' },
];

const values = ref<XFilterValues>(props.filters);

watch(values, (filters) => router.get('/projects', { filters }, { preserveState: true, preserveScroll: true, replace: true }));
</script>

<template>
    <XFilterChips v-model="values" :filters="filters" />
</template>
```

The model holds the chosen values by filter key: `{ status: ['on-track', 'at-risk'], owner: 4 }`. A filter that is off is left out. It changes as soon as a choice is made, with no Apply button, so send it to the server straight away or filter the list in the page.

| Prop | Purpose | Default |
| --- | --- | --- |
| `filters` | What can be filtered, in the order the Filter menu lists them | |
| `label` | Names the group for screen readers | `Filters` |
| `add-text` | The button that adds a filter | `Filter` |
| `clear-text` | The button that removes every filter, shown once two are on. Empty to leave it out | `Clear` |
| `search-from` | A filter's menu gets a search box once it has this many options | `8` |

Set `addText`, `clearText` and `searchFrom` for every list with `filterChips` in `config.ts`.

## Filters

Each filter has a `key`, a `label`, a `type` and, for most types, `options`. An `icon` shows in the chip and in the Filter menu.

| Type | Holds | Chip reads |
| --- | --- | --- |
| `select`, `pills` | One option's value | Owner is Ada Okafor |
| `multiselect`, `checkbox` | A list of values | Status is any of On track, At risk |
| `swatch` | A list of colours, where each option's value is a CSS colour | Colour is any of Red, Blue |
| `date` | `{ preset, start, end }`, days as `2026-12-06` | Updated in Last 7 days |

An option can have a `count`, shown on the right in the menu, and a `color`, shown as a dot in the menu and on the chip. These are the same filters [XTable](/components/table) takes, so one list can drive both.

## Dates

A date filter offers ranges such as "Last 7 days" and "This month", and "Custom dates" opens a calendar for any range. Pick the ranges with `presets`. The value keeps both the range's name and its days, so a saved view can work out "Last 7 days" again tomorrow.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XFilterChips, type XFilter, type XFilterValues } from '@/components/x/filter-chips';

const filters: XFilter[] = [{ key: 'paid', label: 'Paid', type: 'date', presets: ['this-week', 'this-month', 'last-month', 'this-year', 'custom'] }];
const values = ref<XFilterValues>({});
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-3">
        <XFilterChips v-model="values" :filters="filters" />
        <pre class="rounded-lg bg-muted p-3 text-xs">{{ values }}</pre>
    </div>
</template>
```

## In a table

Give XTable `filter-chips` and its filters show as chips beside the search, changed in place, instead of the Filters button and its panel. Turn it on for every table with `table.filterChips` in `config.ts`.

```vue
<script setup lang="ts">
import { useXTable, XTable } from '@/components/x/table';

type Invoice = { id: number; number: string; customer: string; status: string };

const invoices: Invoice[] = [
    { id: 1, number: 'INV-1042', customer: 'Brightlane', status: 'Paid' },
    { id: 2, number: 'INV-1043', customer: 'Kola Foods', status: 'Overdue' },
    { id: 3, number: 'INV-1044', customer: 'Northwind', status: 'Draft' },
    { id: 4, number: 'INV-1045', customer: 'Kola Foods', status: 'Paid' },
];

const table = useXTable<Invoice>({
    id: 'filter-chips-invoices',
    columns: [
        { key: 'number', label: 'Invoice' },
        { key: 'customer', label: 'Customer' },
        { key: 'status', label: 'Status' },
    ],
    filters: [
        {
            key: 'status',
            label: 'Status',
            type: 'multiselect',
            options: [
                { value: 'Paid', label: 'Paid', color: 'var(--success)' },
                { value: 'Overdue', label: 'Overdue', color: 'var(--destructive)' },
                { value: 'Draft', label: 'Draft', color: 'var(--muted-foreground)' },
            ],
        },
        { key: 'customer', label: 'Customer', type: 'select', options: ['Brightlane', 'Kola Foods', 'Northwind'].map((name) => ({ value: name, label: name })) },
    ],
    pagination: false,
});
</script>

<template>
    <XTable :table="table" :rows="invoices" title="Invoices" item-label="invoices" filter-chips />
</template>
```

## Accessibility

The chips sit in a group named by `label`, and each chip is a group of its own, such as "Status filter". Its value is a button that says the whole filter, such as "Status is any of On track, At risk. Change", and its cross says "Remove the status filter".

A menu is a list box: the arrow keys move, Enter or Space picks, and typing jumps to an option, or searches once the list is long. A list of several choices stays open while options are ticked; Escape or a press outside closes it. A filter added from the Filter menu opens its own menu straight away, and goes again if that closes with nothing picked. When a chip is removed, focus moves to the next chip, or to Filter.

## Motion

Menus pop in from the chip that opened them. They follow the `motion` setting in `config.ts`, and stay still when the visitor asks for reduced motion. See [Project settings](/docs/settings#motion).
