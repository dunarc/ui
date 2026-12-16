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
