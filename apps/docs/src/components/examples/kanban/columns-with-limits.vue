<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn } from '@/components/x/kanban';

const columns: XKanbanColumn[] = [
    { id: 'backlog', label: 'Backlog', color: 'var(--muted-foreground)' },
    { id: 'review', label: 'In review', color: 'var(--warning)', limit: 2 },
    { id: 'shipped', label: 'Shipped', color: 'var(--success)' },
];

const cards = ref([
    { id: 1, column: 'backlog', title: 'Export invoices to CSV' },
    { id: 2, column: 'backlog', title: 'Remind customers before a payment is due' },
    { id: 3, column: 'review', title: 'Dark mode for the receipts page' },
    { id: 4, column: 'review', title: 'Faster search on the customers list' },
    { id: 5, column: 'shipped', title: 'Pay with bank transfer' },
]);
</script>

<template>
    <XKanban v-model="cards" :columns="columns" label="Roadmap" :column-width="220" />
</template>
