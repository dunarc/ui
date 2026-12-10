<script setup lang="ts">
import { Send, Trash } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDateTime } from '@/components/x/date-time';
import { XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XMoney } from '@/components/x/money';
import { XStatusBadge } from '@/components/x/status-badge';
import { useXTable, XTable, XTableRowMenu } from '@/components/x/table';
import { useXToast } from '@/components/x/toast';
import { invoices, statuses, type Invoice } from './data';

const props = defineProps<{ grouped?: boolean }>();

const toast = useXToast();
const rows = ref(invoices);

const table = useXTable<Invoice>({
    id: props.grouped ? 'demo-grouped' : 'demo',
    columns: [
        { key: 'number', label: 'Invoice', sortable: true, hideable: false },
        { key: 'customer', label: 'Customer', sortable: true },
        { key: 'status', label: 'Status', width: '8rem' },
        { key: 'issued_at', label: 'Issued', sortable: true, width: '8rem' },
        { key: 'total', label: 'Total', align: 'end', sortable: true, width: '8rem' },
    ],
    filters: [
        { key: 'status', label: 'Status', type: 'checkbox', options: statuses.map((status) => ({ ...status, count: invoices.filter((invoice) => invoice.status === status).length })) },
        { key: 'team', label: 'Team', type: 'pills', options: [{ value: 'Sales', label: 'Sales' }, { value: 'Support', label: 'Support' }] },
        { key: 'customer', label: 'Customer', type: 'multiselect', options: [...new Set(invoices.map((invoice) => invoice.customer))].map((value) => ({ value, label: value })) },
        { key: 'issued_at', label: 'Issued', type: 'date' },
    ],
    selectable: !props.grouped,
    expandable: props.grouped,
    clickable: !props.grouped,
    groupBy: props.grouped ? { by: (invoice) => invoice.status.label, order: ['Overdue', 'Sent'] } : undefined,
    search: props.grouped ? false : { placeholder: 'Search invoices' },
    pagination: props.grouped ? { perPage: 5, style: 'load-more' } : undefined,
});

function remove(ids: (string | number)[]): void {
    rows.value = rows.value.filter((row) => !ids.includes(row.id));
    toast.success(`${ids.length} deleted`);
}
</script>

<template>
    <XTable :table="table" :rows="rows" :title="grouped ? 'Grouped' : 'Invoices'" item-label="invoices" @row-click="toast.info(`Opened ${$event.number}`)">
        <template #cell-status="{ row }"><XStatusBadge size="sm" :status="row.status" /></template>
        <template #cell-issued_at="{ row }"><XDateTime scheme="date" :value="row.issued_at" /></template>
        <template #cell-total="{ row }"><XMoney :value="row.total" /></template>
        <template #row-actions="{ row }">
            <XTableRowMenu :label="`Actions for ${row.number}`">
                <XDropdownMenuItem :icon="Send" @select="toast.success(`${row.number} sent`)">Send</XDropdownMenuItem>
                <XDropdownMenuItem :icon="Trash" danger @select="remove([row.id])">Delete</XDropdownMenuItem>
            </XTableRowMenu>
        </template>
        <template #row-detail="{ row }">{{ row.customer }} was handled by {{ row.team }}.</template>
        <template #bulk-actions="{ ids, clear }"><XButton size="sm" severity="danger" @click="(remove(ids), clear())">Delete</XButton></template>
    </XTable>
</template>
