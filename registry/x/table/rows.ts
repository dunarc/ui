import { isDateValue, isSet } from './filters';
import type { XTableColumn, XTableFilter, XTableFilterValues, XTableSort } from './types';

type Row = Record<string, unknown>;

/** Backend payloads for status, money and dates are objects. These pick the part that compares or reads well. */
function part(value: unknown, keys: string[]): unknown {
    if (typeof value !== 'object' || value === null || value instanceof Date) {
        return value;
    }

    return (value as Row)[keys.find((key) => key in value) ?? ''];
}

export function cellValue<T>(column: Pick<XTableColumn<T>, 'key' | 'accessor'>, row: T): unknown {
    return column.accessor ? column.accessor(row) : (row as Row)[column.key];
}

export function cellText<T>(column: XTableColumn<T>, row: T): string {
    const value = cellValue(column, row);

    if (column.format) {
        return column.format(value, row);
    }

    const text = part(value, ['formatted', 'label', 'name', 'title']);

    return text === null || text === undefined || text === '' ? '—' : String(text);
}

export function searchRows<T>(rows: T[], columns: XTableColumn<T>[], search: string, keys?: string[]): T[] {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return rows;
    }

    return rows.filter((row) => {
        const text = (keys ? keys.map((key) => String(part((row as Row)[key], ['formatted', 'label', 'name']) ?? '')) : columns.map((column) => cellText(column, row))).join(' ').toLowerCase();

        return words.every((word) => text.includes(word));
    });
}

export function filterRows<T>(rows: T[], filters: XTableFilter<T>[], values: XTableFilterValues): T[] {
    const active = filters.filter((filter) => isSet(values[filter.key]));

    return rows.filter((row) =>
        active.every((filter) => {
            const wanted = values[filter.key]!;
            const value = part(cellValue(filter, row), ['iso', 'value', 'id', 'label']);

            if (isDateValue(wanted)) {
                const day = String(value ?? '').slice(0, 10);

                return day >= wanted.start && day <= wanted.end;
            }

            return [wanted].flat().some((choice) => String(choice) === String(value));
        }),
    );
}

/** Empty cells stay last in both directions. */
export function sortRows<T>(rows: T[], columns: XTableColumn<T>[], sort: XTableSort | null): T[] {
    const column = columns.find((candidate) => candidate.key === sort?.key);

    if (!sort || !column) {
        return rows;
    }

    const direction = sort.direction === 'asc' ? 1 : -1;
    const keyed = rows.map((row) => ({ row, value: part(cellValue(column, row), ['minor', 'iso', 'label', 'name', 'value']) }));
    const isEmpty = (value: unknown) => value === null || value === undefined || value === '';

    return keyed
        .sort((left, right) => {
            if (isEmpty(left.value) || isEmpty(right.value)) {
                return Number(isEmpty(left.value)) - Number(isEmpty(right.value));
            }

            const [a, b] = [left.value, right.value].map((value) => (value instanceof Date ? value.getTime() : value));

            return direction * (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'en', { numeric: true }));
        })
        .map(({ row }) => row);
}

export type XTableGroup<T> = { key: string; label: string; rows: T[] };

export function groupRows<T>(rows: T[], groupBy: { by: (row: T) => string; label?: (key: string, rows: T[]) => string; order?: string[] }): XTableGroup<T>[] {
    const groups = new Map<string, T[]>();

    for (const row of rows) {
        const key = groupBy.by(row);

        groups.set(key, [...(groups.get(key) ?? []), row]);
    }

    const position = (key: string): number => {
        const index = groupBy.order?.indexOf(key) ?? -1;

        return index === -1 ? Number.MAX_SAFE_INTEGER : index;
    };

    return [...groups]
        .sort(([left], [right]) => position(left) - position(right))
        .map(([key, items]) => ({ key, label: groupBy.label?.(key, items) ?? key, rows: items }));
}
