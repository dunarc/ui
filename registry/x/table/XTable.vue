<script setup lang="ts" generic="T extends object">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XChip } from '@/components/x/chip';
import { xConfig } from '@/components/x/config';
import { XDropdownMenu, XDropdownMenuCheckbox, XDropdownMenuLabel, XDropdownMenuRadio } from '@/components/x/dropdown-menu';
import { XEmptyState } from '@/components/x/empty-state';
import { XFilterChips } from '@/components/x/filter-chips';
import { XInput } from '@/components/x/input';
import { focusClass, scrollFocusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XPagination } from '@/components/x/pagination';
import { XSelectionBar } from '@/components/x/selection-bar';
import { XSkeleton } from '@/components/x/skeleton';
import { filterRows, groupRows, searchRows, sortRows } from './rows';
import type { XTableFilterValues, XTableMeta } from './types';
import type { XTableState } from './useXTable';
import XTableFilters from './XTableFilters.vue';
import XTableRow from './XTableRow.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = withDefaults(
    defineProps<{
        /** From useXTable(). */
        table: XTableState<T>;
        /** Client mode: every row. Server mode: the current page. */
        rows: T[];
        /** Server mode: Laravel's paginator, or its `meta`. */
        meta?: XTableMeta | null;
        title?: string;
        /** Plural noun, such as "customers". Also names the table when there is no title. */
        itemLabel?: string;
        /** The first load. Later ones keep the rows and fade them. */
        loading?: boolean;
        emptyTitle?: string;
        emptyDescription?: string;
        emptyIcon?: Component;
        /** Bulk actions in a floating XSelectionBar instead of the strip above the rows. Use XSelectionBarAction in the bulk-actions slot. */
        selectionBar?: boolean;
        /** Filters as XFilterChips beside the search, changed in place, instead of the Filters button and its panel. */
        filterChips?: boolean;
        /** Leaves out the row with the search, filters and column buttons, for a page that draws its own above the table. */
        hideToolbar?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { itemLabel: 'results', emptyIcon: () => xIcons.empty, selectionBar: false, filterChips: false, hideToolbar: false, ...xConfig.components.table },
);

const emit = defineEmits<{ 'row-click': [row: T] }>();

const slots = defineSlots<{
    [cell: `cell-${string}`]: (props: { row: T; value: unknown; text: string }) => unknown;
    /** Buttons or XTableRowMenu at the end of each row. */
    'row-actions'?: (props: { row: T }) => unknown;
    'row-detail'?: (props: { row: T }) => unknown;
    /** Replaces the whole row on phones. */
    'mobile-card'?: (props: { row: T }) => unknown;
    'bulk-actions'?: (props: { ids: (string | number)[]; clear: () => void }) => unknown;
    /** A button for the empty state. */
    empty?: () => unknown;
    'group-footer'?: (props: { group: string; rows: T[] }) => unknown;
    /** Beside the filters. */
    toolbar?: () => unknown;
    footer?: () => unknown;
}>();

const filtersOpen = ref(false);
const typed = ref(props.table.search);

const options = computed(() => props.table.options);
const searchOptions = computed(() => (options.value.search === false ? null : (options.value.search ?? {})));
const hideable = computed(() => options.value.columns.filter((column) => column.hideable !== false));

function matching(values: XTableFilterValues): T[] {
    return searchRows(filterRows(props.rows, props.table.filters, values), options.value.columns, props.table.search, searchOptions.value?.keys);
}

/** Client mode: everything that matches, in order. Groups stay together across pages. */
const matched = computed(() => {
    if (props.table.server) {
        return props.rows;
    }

    const sorted = sortRows(matching(props.table.filterValues), options.value.columns, props.table.sort);

    return options.value.groupBy ? groupRows(sorted, options.value.groupBy).flatMap((group) => group.rows) : sorted;
});

const total = computed(() => (props.table.server ? (props.meta?.total ?? props.rows.length) : matched.value.length));
const perPage = computed(() => Number(props.meta?.per_page) || props.table.perPage);
const lastPage = computed(() => Math.max(1, Math.ceil(total.value / perPage.value)));
/** The page on screen. In server mode a failed visit leaves the old rows, so this stays too. */
const shownPage = computed(() => (props.table.server ? props.meta?.current_page : undefined) ?? props.table.page);
const loadMore = computed(() => props.table.pagination?.style === 'load-more');

const visible = computed(() => {
    if (props.table.server || !props.table.pagination) {
        return matched.value;
    }

    const end = props.table.page * perPage.value;

    return matched.value.slice(loadMore.value ? 0 : end - perPage.value, end);
});

const groups = computed(() => (options.value.groupBy ? groupRows(visible.value, options.value.groupBy) : [{ key: '', label: '', rows: visible.value }]));
const narrowed = computed(() => props.table.search.trim() !== '' || props.table.active.length > 0);
const hasActions = computed(() => Boolean(slots['row-actions']));
const columnCount = computed(() => props.table.visibleColumns.length + Number(Boolean(options.value.selectable)) + Number(Boolean(options.value.expandable)) + Number(hasActions.value) + Number(!slots['mobile-card']));

const pageIds = computed(() => visible.value.map((row) => props.table.rowId(row)));
const selectedOnPage = computed(() => pageIds.value.filter((id) => props.table.selectedIds.includes(id)).length);
const selectAll = computed({
    get: () => (selectedOnPage.value > 0 && selectedOnPage.value < pageIds.value.length ? 'indeterminate' : selectedOnPage.value > 0),
    set: (checked) => {
        const others = props.table.selectedIds.filter((id) => !pageIds.value.includes(id));

        // eslint-disable-next-line vue/no-mutating-props -- shared state from useXTable
        props.table.selectedIds = checked ? [...others, ...pageIds.value] : others;
    },
});

/** Phones have no column headings to press, so they sort from a menu. */
const sortable = computed(() => options.value.columns.filter((column) => column.sortable));
const sortOptions = computed(() => [
    ...(options.value.sort ? [] : [{ value: '', label: 'Original order' }]),
    ...sortable.value.flatMap(({ key, label }) => [{ value: `asc ${key}`, label: `${label}, ascending` }, { value: `desc ${key}`, label: `${label}, descending` }]),
]);
const sortChoice = computed({
    get: () => (props.table.sort ? `${props.table.sort.direction} ${props.table.sort.key}` : ''),
    set: (choice) => {
        const [direction, ...key] = choice.split(' ');

        props.table.setSort(choice ? { key: key.join(' '), direction: direction as 'asc' | 'desc' } : null);
    },
});

const ariaSort = (key: string) => (props.table.sort?.key !== key ? 'none' : props.table.sort.direction === 'asc' ? 'ascending' : 'descending');
const perPageOptions = computed(() => (props.table.pagination?.perPageOptions ?? []).map((value) => ({ value: String(value), label: `${value} per page` })));

let timer: ReturnType<typeof setTimeout> | undefined;

function onSearch(value: string | number | null): void {
    typed.value = String(value ?? '');
    clearTimeout(timer);
    timer = setTimeout(() => props.table.setSearch(typed.value), props.table.server ? 300 : 0);
}

onBeforeUnmount(() => clearTimeout(timer));

watch(() => props.table.search, (value) => (typed.value = value));

// Deleting the last row of the last page steps back one page.
function leaveEmptyPage(): void {
    if (props.table.pagination && props.table.page > lastPage.value && (!props.table.server || props.meta)) {
        props.table.setPage(lastPage.value);
    }
}

onMounted(leaveEmptyPage);
watch(
    () => props.meta?.current_page,
    (page) => {
        if (props.table.server && page) {
            // eslint-disable-next-line vue/no-mutating-props -- shared state from useXTable
            props.table.page = page;
        }
    },
    { immediate: true },
);
watch(lastPage, leaveEmptyPage);
</script>

<template>
    <section :aria-busy="loading || table.loading || undefined" :class="cn('x-table min-w-0 overflow-hidden rounded-card border border-card-border bg-card text-card-foreground', scrollFocusClass, props.class)">
        <div v-if="!hideToolbar && (title || searchOptions || table.filters.length || hideable.length || sortable.length || $slots.toolbar)" class="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:gap-4">
            <h2 v-if="title" class="shrink-0 text-base font-semibold">{{ title }}</h2>
            <div v-if="searchOptions" class="min-w-0 flex-1 lg:max-w-md">
                <XInput :model-value="typed" type="search" class="h-control-sm min-h-10" :aria-label="searchOptions.placeholder ?? 'Search'" :placeholder="searchOptions.placeholder ?? 'Search'" @update:model-value="onSearch"><template #leading><XIcon name="search" /></template></XInput>
            </div>
            <XFilterChips v-if="filterChips && table.filters.length" :filters="table.filters" :model-value="table.filterValues" class="min-w-0" @update:model-value="table.setFilters" />
            <div class="flex flex-wrap items-center gap-2 lg:ml-auto">
                <XButton v-if="table.filters.length && !filterChips" size="sm" severity="secondary" class="min-h-10" aria-haspopup="dialog" @click="filtersOpen = true">
                    <template #leading><XIcon name="filter" class="size-4" /></template>Filters<template v-if="table.active.length" #trailing><XBadge tone="primary" variant="solid">{{ table.active.length }}</XBadge></template>
                </XButton>
                <XDropdownMenu v-if="hideable.length">
                    <template #trigger><XButton icon size="sm" severity="secondary" class="hidden size-10 lg:inline-flex" aria-label="Show or hide columns"><XIcon name="columns" class="size-4" /></XButton></template>
                    <XDropdownMenuLabel>Columns</XDropdownMenuLabel>
                    <XDropdownMenuCheckbox v-for="column in hideable" :key="column.key" :model-value="!table.hidden.includes(column.key)" :disabled="!table.hidden.includes(column.key) && table.visibleColumns.length === 1" @update:model-value="table.toggleColumn(column.key)">{{ column.label }}</XDropdownMenuCheckbox>
                </XDropdownMenu>
                <XDropdownMenu v-if="sortable.length" align="start">
                    <template #trigger>
                        <XButton size="sm" severity="secondary" class="min-h-10 lg:hidden"><template #leading><XIcon name="sort" class="size-4" /></template>Sort</XButton>
                    </template>
                    <XDropdownMenuRadio v-model="sortChoice" label="Sort" :options="sortOptions" />
                </XDropdownMenu>
                <slot name="toolbar" />
            </div>
        </div>

        <!-- One strip with two jobs: bulk actions while rows are selected, otherwise the active filters. -->
        <div v-if="table.selectedIds.length && !selectionBar" class="flex flex-wrap items-center gap-3 border-b border-border bg-muted px-5 py-3 text-sm">
            <span class="font-medium" role="status">{{ table.selectedIds.length }} selected</span>
            <slot name="bulk-actions" :ids="table.selectedIds" :clear="table.clearSelection" />
            <XButton size="sm" severity="neutral" scheme="ghost" class="ml-auto" @click="table.clearSelection">Clear</XButton>
        </div>
        <div v-else-if="table.active.length && !filterChips && !hideToolbar" class="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3">
            <XChip v-for="filter in table.active" :key="filter.label" :label="filter.label" removable @remove="table.setFilters({ ...table.filterValues, [filter.key]: filter.without })" />
            <XButton size="xs" severity="neutral" scheme="ghost" @click="table.setFilters({})">Clear all</XButton>
        </div>

        <XTableFilters v-if="table.filters.length && !filterChips && !hideToolbar" v-model:open="filtersOpen" :table="table" :item-label="itemLabel" :count="(values) => matching(values).length" />

        <div v-if="loading" class="flex flex-col" aria-hidden="true">
            <div v-for="row in 5" :key="row" class="flex items-center gap-6 border-b border-border px-5 py-4 last:border-b-0"><XSkeleton class="flex-2" /><XSkeleton v-for="cell in Math.min(4, Math.max(0, table.visibleColumns.length - 1))" :key="cell" class="hidden flex-1 lg:block" /></div>
        </div>
        <XEmptyState v-else-if="visible.length === 0 && narrowed" variant="compact" :icon="xIcons.noResults" title="No matches" description="Try another search, or clear the filters.">
            <template #action><XButton size="sm" severity="secondary" @click="table.clear">Clear search and filters</XButton></template>
        </XEmptyState>
        <XEmptyState v-else-if="visible.length === 0" variant="compact" :icon="emptyIcon" :title="emptyTitle ?? `No ${itemLabel} yet`" :description="emptyDescription">
            <template v-if="$slots.empty" #action><slot name="empty" /></template>
        </XEmptyState>

        <div v-else role="region" tabindex="0" data-scroll :aria-label="title ?? itemLabel" :class="cn('relative overflow-x-auto outline-none transition-opacity', table.loading && 'pointer-events-none opacity-50')">
            <table role="table" :aria-label="title ?? itemLabel" class="block w-full border-collapse lg:table">
                <thead role="rowgroup" class="hidden lg:table-header-group">
                    <tr role="row" class="border-b border-border text-xs text-muted-foreground">
                        <th v-if="options.selectable" role="columnheader" scope="col" class="w-10 py-3 pl-5"><XCheckbox v-model="selectAll" aria-label="Select all on this page" /></th>
                        <th v-if="options.expandable" role="columnheader" scope="col" class="w-10"><span class="sr-only">Details</span></th>
                        <th
                            v-for="column in table.visibleColumns"
                            :key="column.key"
                            role="columnheader"
                            scope="col"
                            :aria-sort="column.sortable ? ariaSort(column.key) : undefined"
                            :style="{ width: column.width, minWidth: column.width }"
                            :class="cn('px-3 py-3 text-left font-medium whitespace-nowrap first:pl-5 last:pr-5', column.align === 'center' && 'text-center', column.align === 'end' && 'text-right')"
                        >
                            <button v-if="column.sortable" type="button" :class="cn('inline-flex items-center gap-1 rounded-sm font-medium hover:text-foreground', focusClass, table.sort?.key === column.key && 'text-foreground')" @click="table.toggleSort(column.key)">
                                {{ column.label }}
                                <XIcon :icon="table.sort?.key !== column.key ? xIcons.chevronsUpDown : table.sort.direction === 'asc' ? xIcons.arrowUp : xIcons.arrowDown" class="size-3.5" aria-hidden="true" />
                            </button>
                            <template v-else>{{ column.label }}</template>
                        </th>
                        <th v-if="hasActions" role="columnheader" scope="col"><span class="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody v-for="group in groups" :key="group.key" role="rowgroup" class="block border-b border-border last:border-b-0 lg:table-row-group">
                    <tr v-if="options.groupBy" role="row" class="block border-b border-border bg-muted lg:table-row">
                        <th role="rowheader" scope="rowgroup" :colspan="columnCount" class="block px-5 py-2.5 text-left text-xs font-medium lg:table-cell">{{ group.label }}<span class="ml-2 font-normal text-muted-foreground tabular-nums">{{ group.rows.length }}</span></th>
                    </tr>
                    <XTableRow v-for="row in group.rows" :key="table.rowId(row)" :table="table" :row="row" :has-actions="hasActions" :has-mobile-card="Boolean($slots['mobile-card'])" :column-count="columnCount" @row-click="emit('row-click', $event)">
                        <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps"><slot :name="name as 'row-detail'" v-bind="slotProps as any" /></template>
                    </XTableRow>
                    <tr v-if="$slots['group-footer']" role="row" class="block lg:table-row"><td role="cell" :colspan="columnCount" class="block px-5 py-3 text-sm lg:table-cell"><slot name="group-footer" :group="group.key" :rows="group.rows" /></td></tr>
                </tbody>
            </table>
        </div>

        <div v-if="table.pagination && !loading && visible.length" class="flex flex-wrap items-center gap-3 border-t border-border px-5 py-4 text-sm">
            <template v-if="loadMore">
                <span class="text-muted-foreground tabular-nums">Showing {{ visible.length }} of {{ total }}</span>
                <XButton v-if="shownPage < lastPage" size="sm" severity="secondary" class="ml-auto" :loading="table.loading" @click="table.setPage(shownPage + 1)">Load more</XButton>
            </template>
            <template v-else>
                <XDropdownMenu v-if="perPageOptions.length > 1 && total > Number(perPageOptions[0]!.value)" align="start">
                    <template #trigger><XButton size="sm" severity="secondary">{{ perPage }} per page</XButton></template>
                    <XDropdownMenuRadio :model-value="String(perPage)" label="Rows per page" :options="perPageOptions" @update:model-value="table.setPerPage(Number($event))" />
                </XDropdownMenu>
                <XPagination class="flex-1" :page="shownPage" :total="total" :per-page="perPage" :simple="table.pagination.style === 'simple'" :disabled="table.loading" :label="`Pages of ${title ?? itemLabel}`" @update:page="table.setPage" />
            </template>
        </div>
        <div v-if="$slots.footer" class="border-t border-border px-5 py-4"><slot name="footer" /></div>

        <XSelectionBar v-if="selectionBar && options.selectable" :count="table.selectedIds.length" :label="`Selected ${itemLabel}`" @clear="table.clearSelection">
            <slot name="bulk-actions" :ids="table.selectedIds" :clear="table.clearSelection" />
        </XSelectionBar>
    </section>
</template>
