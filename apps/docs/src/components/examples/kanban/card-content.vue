<script setup lang="ts">
import { ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XKanban, type XKanbanColumn } from '@/components/x/kanban';

type Ticket = { id: string; column: string; title: string; tag: string; due: string; owner: string };

const columns: XKanbanColumn[] = [
    { id: 'todo', label: 'To do' },
    { id: 'doing', label: 'In progress' },
];

const tickets = ref<Ticket[]>([
    { id: 'HAL-12', column: 'todo', title: 'Write the welcome email', tag: 'Marketing', due: 'Jan 8', owner: 'Ada Okafor' },
    { id: 'HAL-14', column: 'todo', title: 'Price the yearly plan', tag: 'Billing', due: 'Jan 12', owner: 'Tunde Bello' },
    { id: 'HAL-9', column: 'doing', title: 'Fix the slow invoice list', tag: 'Bug', due: 'Today', owner: 'Chioma Eze' },
]);
</script>

<template>
    <XKanban v-model="tickets" :columns="columns" label="Tickets" :column-width="240">
        <template #card="{ card }">
            <span class="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span class="font-mono">{{ card.id }}</span>
                <XBadge :tone="card.tag === 'Bug' ? 'danger' : 'neutral'">{{ card.tag }}</XBadge>
            </span>
            <span class="mt-1.5 block font-medium">{{ card.title }}</span>
            <span class="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>Due {{ card.due }}</span>
                <XAvatar :name="card.owner" size="xs" />
            </span>
        </template>
    </XKanban>
</template>
