<script setup lang="ts">
import { Send, Trash } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XMoney } from '@/components/x/money';
import { XStatusBadge, type XStatus } from '@/components/x/status-badge';
import { useXTable, XTable, XTableRowMenu } from '@/components/x/table';

type Invoice = { id: number; number: string; customer: string; status: XStatus & { value: string }; total: number };

const statuses = [
    { value: 'paid', label: 'Paid', colour: 'success' as const },
    { value: 'sent', label: 'Sent', colour: 'info' as const },
    { value: 'overdue', label: 'Overdue', colour: 'danger' as const },
    { value: 'draft', label: 'Draft', colour: 'neutral' as const },
];
const customers = ['Acme Ltd', 'Northwind Traders', 'Lagos Print House', 'Blue Harbour'];

const invoices = ref<Invoice[]>(
    Array.from({ length: 18 }, (_, index) => ({
        id: index + 1,
        number: `INV-${1034 - index}`,
        customer: customers[index % 4]!,
        status: statuses[(index * 3) % 4]!,
        total: ((index * 7919) % 900) * 1000 + 12500,
    })),
);

const table = useXTable<Invoice>({
    id: 'invoices-demo',
    columns: [
        { key: 'number', label: 'Invoice', sortable: true, hideable: false },
        { key: 'customer', label: 'Customer', sortable: true },
        { key: 'status', label: 'Status', width: '8rem' },
        { key: 'total', label: 'Total', align: 'end', sortable: true, width: '8rem' },
    ],
    filters: [{ key: 'status', label: 'Status', type: 'checkbox', options: statuses }],
    search: { placeholder: 'Search invoices' },
    pagination: { perPage: 5 },
    selectable: true,
});

function remove(ids: (string | number)[]): void {
    invoices.value = invoices.value.filter((invoice) => !ids.includes(invoice.id));
}
</script>

<template>
    <XTable class="w-full" :table="table" :rows="invoices" title="Invoices" item-label="invoices">
        <template #cell-status="{ row }"><XStatusBadge size="sm" :status="row.status" /></template>
        <template #cell-total="{ row }"><XMoney :value="row.total" /></template>
        <template #row-actions="{ row }">
            <XTableRowMenu :label="`Actions for ${row.number}`">
                <XDropdownMenuItem :icon="Send">Send</XDropdownMenuItem>
                <XDropdownMenuItem :icon="Trash" danger @select="remove([row.id])">Delete</XDropdownMenuItem>
            </XTableRowMenu>
        </template>
        <template #bulk-actions="{ ids, clear }">
            <XButton size="sm" severity="danger" @click="(remove(ids), clear())">Delete</XButton>
        </template>
    </XTable>
</template>
