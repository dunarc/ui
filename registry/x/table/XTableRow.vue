<script setup lang="ts" generic="T extends object">
import { ChevronRight } from '@lucide/vue';
import { computed, ref, useId } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { cellText, cellValue } from './rows';
import type { XTableState } from './useXTable';

const props = defineProps<{ table: XTableState<T>; row: T; hasActions: boolean; hasMobileCard: boolean; columnCount: number }>();

const emit = defineEmits<{ 'row-click': [row: T] }>();

defineSlots<{
    [cell: `cell-${string}`]: (props: { row: T; value: unknown; text: string }) => unknown;
    'row-actions'?: (props: { row: T }) => unknown;
    'row-detail'?: (props: { row: T }) => unknown;
    'mobile-card'?: (props: { row: T }) => unknown;
}>();

const detailsId = useId();
const mobileOpen = ref(false);

const options = computed(() => props.table.options);
const id = computed(() => props.table.rowId(props.row));
const lead = computed(() => props.table.visibleColumns.find((column) => column.key === options.value.mobileKey) ?? props.table.visibleColumns[0]);
const details = computed(() => props.table.visibleColumns.filter((column) => column !== lead.value && column.mobile !== false));
const name = computed(() => (lead.value ? cellText(lead.value, props.row) : ''));
const opens = computed(() => Boolean(options.value.rowHref) || options.value.clickable);
const expanded = computed(() => props.table.expandedIds.includes(id.value));
const alignClass = { start: '', center: 'lg:text-center', end: 'lg:text-right lg:tabular-nums' };

/** Clicking anywhere on the row clicks its link, so ⌘-click and the router work as usual. */
function onClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (target.closest('a, button, input, label, select, textarea, [data-x-table-ignore]') || window.getSelection()?.toString()) {
        return;
    }

    const link = (event.currentTarget as HTMLElement).querySelector('[data-x-row-link]');

    if (link) {
        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: event.metaKey, ctrlKey: event.ctrlKey, shiftKey: event.shiftKey }));
    } else if (!window.matchMedia('(min-width: 1024px)').matches) {
        mobileOpen.value = !mobileOpen.value;
    }
}
</script>

<template>
    <!-- Phones stack the cells, which removes a table's built-in roles, so they are written out. -->
    <tr
        role="row"
        :aria-selected="options.selectable ? table.selectedIds.includes(id) : undefined"
        :class="cn('x-table-row flex flex-wrap items-center gap-x-3 border-b border-border px-5 py-2 transition-colors last:border-b-0 hover:bg-muted/50 aria-selected:bg-muted lg:table-row', opens && 'cursor-pointer')"
        @click="onClick"
    >
        <td v-if="options.selectable" role="cell" data-x-table-ignore class="lg:w-10 lg:py-3 lg:pl-5"><XCheckbox :model-value="table.selectedIds.includes(id)" :aria-label="`Select ${name}`" @update:model-value="table.toggleSelected(row)" /></td>
        <td v-if="options.expandable" role="cell" data-x-table-ignore class="lg:w-10 lg:pl-4">
            <XButton icon severity="neutral" scheme="ghost" class="size-8" :aria-expanded="expanded" :aria-label="`Details of ${name}`" @click="table.toggleExpanded(row)"><ChevronRight :class="cn('size-4 transition-transform motion-reduce:transition-none', expanded && 'rotate-90')" :stroke-width="1.5" /></XButton>
        </td>
        <td v-if="hasMobileCard" role="cell" class="min-w-0 flex-1 py-1 lg:hidden"><slot name="mobile-card" :row="row" /></td>
        <td
            v-for="column in table.visibleColumns"
            :key="column.key"
            role="cell"
            :class="cn('text-sm lg:table-cell lg:px-3 lg:py-3 lg:first:pl-5 lg:last:pr-5', alignClass[column.align ?? 'start'], column === lead && !hasMobileCard ? 'order-none min-w-0 flex-1 py-1' : 'hidden')"
        >
            <component
                :is="column === lead && opens ? XLink : 'div'"
                v-bind="column === lead && opens ? { as: 'button', 'data-x-row-link': '', ...(options.rowHref ? { href: options.rowHref(row) } : { type: 'button', onClick: () => emit('row-click', row) }) } : {}"
                :class="column === lead && opens && cn('block max-w-full rounded-sm text-left', focusClass)"
            >
                <slot :name="`cell-${column.key}`" :row="row" :value="cellValue(column, row)" :text="cellText(column, row)"><span :class="cn('break-words', column === lead && 'font-medium')">{{ cellText(column, row) }}</span></slot>
            </component>
        </td>
        <td v-if="hasActions" role="cell" data-x-table-ignore class="cursor-default lg:w-px lg:pr-4 lg:pl-3"><div class="flex items-center justify-end gap-1"><slot name="row-actions" :row="row" /></div></td>
        <td v-if="!hasMobileCard && details.length" role="cell" class="lg:hidden">
            <XButton icon severity="neutral" scheme="ghost" class="-mr-2 size-10" :aria-expanded="mobileOpen" :aria-controls="mobileOpen ? detailsId : undefined" :aria-label="`More about ${name}`" @click="mobileOpen = !mobileOpen"><ChevronRight :class="cn('size-4 transition-transform motion-reduce:transition-none', mobileOpen && 'rotate-90')" :stroke-width="1.5" /></XButton>
        </td>
        <td v-if="mobileOpen && !hasMobileCard" :id="detailsId" role="cell" data-x-table-ignore class="basis-full cursor-default py-2 lg:hidden">
            <dl class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-x-4 gap-y-3 rounded-lg bg-muted p-4 text-sm">
                <template v-for="column in details" :key="column.key">
                    <dt class="text-muted-foreground">{{ column.label }}</dt>
                    <dd class="min-w-0"><slot :name="`cell-${column.key}`" :row="row" :value="cellValue(column, row)" :text="cellText(column, row)">{{ cellText(column, row) }}</slot></dd>
                </template>
            </dl>
        </td>
    </tr>
    <tr v-if="options.expandable && expanded" role="row" class="block border-b border-border bg-muted/50 last:border-b-0 lg:table-row">
        <td role="cell" :colspan="columnCount" class="block p-5 text-sm lg:table-cell"><slot name="row-detail" :row="row" /></td>
    </tr>
</template>
