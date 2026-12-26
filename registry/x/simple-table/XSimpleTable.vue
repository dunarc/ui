<script setup lang="ts" generic="T extends object">
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XSimpleColumn } from './types';

const props = withDefaults(
    defineProps<{
        columns: XSimpleColumn[];
        rows: T[];
        /** What the table lists, for screen readers. */
        label: string;
        /** Property that identifies a row. */
        rowKey?: string;
        emptyText?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { rowKey: 'id', emptyText: 'Nothing to show yet.' },
);

/** `cell-<key>` for any cell, and `footer` for total rows. */
defineSlots<{ footer?: () => unknown; [cell: `cell-${string}`]: (props: { row: T; value: unknown }) => unknown }>();

/** Lines up with the title of an XCard around it. */
const edgeClass = 'first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6';
const alignClass = { start: 'text-left', center: 'text-center', end: 'text-right tabular-nums' };
const read = (row: T, key: string): unknown => (row as Record<string, unknown>)[key];
</script>

<template>
    <div role="region" tabindex="0" :aria-label="label" :class="cn('x-simple-table relative w-full overflow-x-auto rounded-lg', focusClass, props.class)">
        <table class="w-full border-collapse text-sm">
            <thead>
                <tr class="border-b border-border">
                    <th v-for="column in columns" :key="column.key" scope="col" :class="cn(edgeClass, 'px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground', alignClass[column.align ?? 'start'], column.class)">{{ column.label }}</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(row, index) in rows" :key="String(read(row, rowKey) ?? index)" class="border-b border-border last:border-b-0">
                    <td v-for="column in columns" :key="column.key" :class="cn(edgeClass, 'px-4 py-3', alignClass[column.align ?? 'start'], column.class)">
                        <slot :name="`cell-${column.key}`" :row="row" :value="read(row, column.key)">{{ read(row, column.key) ?? '—' }}</slot>
                    </td>
                </tr>
                <tr v-if="rows.length === 0"><td :colspan="columns.length" class="px-4 py-10 text-center text-muted-foreground">{{ emptyText }}</td></tr>
            </tbody>
            <tfoot v-if="$slots.footer" class="border-t border-border font-medium [&_td]:px-4 [&_td]:py-3 [&_td:first-child]:pl-5 [&_td:last-child]:pr-5 sm:[&_td:first-child]:pl-6 sm:[&_td:last-child]:pr-6"><slot name="footer" /></tfoot>
        </table>
    </div>
</template>
