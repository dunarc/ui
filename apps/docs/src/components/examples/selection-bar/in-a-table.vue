<script setup lang="ts">
import { Archive, Send } from '@dunarc/icons';
import { XSelectionBarAction } from '@/components/x/selection-bar';
import { useXTable, XTable } from '@/components/x/table';

type Invoice = { id: number; number: string; customer: string };

const invoices: Invoice[] = [
    { id: 1, number: 'INV-1042', customer: 'Brightlane' },
    { id: 2, number: 'INV-1043', customer: 'Kola Foods' },
    { id: 3, number: 'INV-1044', customer: 'Northwind' },
];

const table = useXTable<Invoice>({
    id: 'selection-bar-invoices',
    columns: [
        { key: 'number', label: 'Invoice' },
        { key: 'customer', label: 'Customer' },
    ],
    selectable: true,
    search: false,
    pagination: false,
});
</script>

<template>
    <XTable :table="table" :rows="invoices" title="Invoices" item-label="invoices" selection-bar>
        <template #bulk-actions="{ clear }">
            <XSelectionBarAction :icon="Send" @click="clear">Send</XSelectionBarAction>
            <XSelectionBarAction :icon="Archive" @click="clear">Archive</XSelectionBarAction>
        </template>
    </XTable>
</template>
