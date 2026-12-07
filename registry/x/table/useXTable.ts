import { computed, onMounted, reactive, ref, type UnwrapNestedRefs } from 'vue';
import { activeFilters, filterQuery, readFilters } from './filters';
import type { XTableFilterValues, XTableOptions, XTableQuery, XTableSort } from './types';

type RowId = string | number;

const toggle = <V>(list: V[], item: V): V[] => (list.includes(item) ? list.filter((other) => other !== item) : [...list, item]);

function createTable<T extends object>(options: XTableOptions<T>) {
    const { columns, filters = [], onQuery } = options;
    const pagination = options.pagination === false ? null : { perPage: 10, perPageOptions: [10, 25, 50], style: 'pages' as const, ...options.pagination };
    const initial = { ...options.query } as Record<string, unknown>;
    const storageKey = `x-table:${options.id}:hidden-columns`;

    const search = ref(typeof initial.search === 'string' ? initial.search : '');
    const filterValues = ref<XTableFilterValues>(readFilters(filters, initial));
    const sort = ref<XTableSort | null>(
        typeof initial.sort === 'string' ? { key: initial.sort, direction: initial.direction === 'desc' ? 'desc' : 'asc' } : (options.sort ?? null),
    );
    const page = ref(Number(initial.page) || 1);
    const perPage = ref(Number(initial.per_page) || pagination?.perPage || 10);
    const loading = ref(false);
    const hidden = ref<string[]>([]);
    const selectedIds = ref<RowId[]>([]);
    const expandedIds = ref<RowId[]>([]);

    const rowId = (row: T): RowId => (row as Record<string, unknown>)[options.rowKey ?? 'id'] as RowId;
    const visibleColumns = computed(() => columns.filter((column) => !hidden.value.includes(column.key)));
    const active = computed(() => activeFilters(filters, filterValues.value));

    /** Only what is set, so addresses stay short. */
    function query(values: XTableFilterValues = filterValues.value): XTableQuery {
        return {
            ...(search.value.trim() && { search: search.value.trim() }),
            ...filterQuery(filters, values),
            ...(sort.value && { sort: sort.value.key, direction: sort.value.direction }),
            ...(pagination && page.value > 1 && { page: page.value }),
            ...(pagination && perPage.value !== pagination.perPage && { per_page: perPage.value }),
        };
    }

    function refresh(): void {
        onQuery?.(query(), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => {
                loading.value = true;
            },
            onFinish: () => {
                loading.value = false;
            },
        });
    }

    /** Anything that changes which rows match goes back to the first page. */
    function restart(): void {
        page.value = 1;
        refresh();
    }

    function setSearch(value: string): void {
        if (value !== search.value) {
            search.value = value;
            restart();
        }
    }

    function setFilters(values: XTableFilterValues): void {
        filterValues.value = values;
        restart();
    }

    function setPage(value: number): void {
        page.value = value;
        refresh();
    }

    function setPerPage(value: number): void {
        perPage.value = value;
        restart();
    }

    /** Null goes back to the starting order. */
    function setSort(value: XTableSort | null): void {
        sort.value = value ?? options.sort ?? null;
        restart();
    }

    /** Ascending, descending, then back to the starting order. */
    function toggleSort(key: string): void {
        const direction = sort.value?.key === key ? sort.value.direction : null;

        // When the table starts with this column, its two directions are all there is.
        setSort(direction === 'asc' ? { key, direction: 'desc' } : direction === 'desc' && options.sort?.key !== key ? null : { key, direction: 'asc' });
    }

    function clear(): void {
        search.value = '';
        setFilters({});
    }

    function toggleColumn(key: string): void {
        hidden.value = toggle(hidden.value, key);
        localStorage.setItem(storageKey, JSON.stringify(hidden.value));
    }

    onMounted(() => {
        try {
            const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');

            hidden.value = columns.filter((column) => column.hideable !== false && Array.isArray(saved) && saved.includes(column.key)).map((column) => column.key);
        } catch {
            // Damaged storage means every column shows.
        }

        // An old link to "Last 7 days" carries the dates it had then, so the rows are loaded again for today.
        const current = filterQuery(filters, filterValues.value);

        if (onQuery && Object.keys(current).some((key) => /_(from|to)$/.test(key) && key in initial && current[key] !== initial[key])) {
            restart();
        }
    });

    return {
        options,
        server: onQuery !== undefined,
        filters,
        pagination,
        search,
        filterValues,
        active,
        sort,
        page,
        perPage,
        loading,
        hidden,
        visibleColumns,
        selectedIds,
        expandedIds,
        rowId,
        query,
        refresh,
        setSearch,
        setFilters,
        setPage,
        setPerPage,
        setSort,
        toggleSort,
        toggleColumn,
        clear,
        toggleSelected: (row: T) => {
            selectedIds.value = toggle(selectedIds.value, rowId(row));
        },
        toggleExpanded: (row: T) => {
            expandedIds.value = toggle(expandedIds.value, rowId(row));
        },
        clearSelection: () => {
            selectedIds.value = [];
        },
    };
}

/** State of one table. Pass it to XTable. */
export type XTableState<T extends object> = Omit<UnwrapNestedRefs<ReturnType<typeof createTable<T>>>, keyof Typed<T>> & Typed<T>;

/** Vue's unwrapping would rewrite the row type, so these keep theirs. */
type Typed<T extends object> = {
    options: XTableOptions<T>;
    filters: NonNullable<XTableOptions<T>['filters']>;
    visibleColumns: XTableOptions<T>['columns'];
    rowId: (row: T) => RowId;
    toggleSelected: (row: T) => void;
    toggleExpanded: (row: T) => void;
};

export function useXTable<T extends object>(options: XTableOptions<T>): XTableState<T> {
    return reactive(createTable(options)) as unknown as XTableState<T>;
}
