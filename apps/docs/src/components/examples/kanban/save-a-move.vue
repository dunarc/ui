<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn, type XKanbanMove } from '@/components/x/kanban';
import { useXToast } from '@/components/x/toast';

type Task = { id: number; column: string; title: string };

const toast = useXToast();

const columns: XKanbanColumn[] = [
    { id: 'todo', label: 'To do' },
    { id: 'done', label: 'Done' },
];

const tasks = ref<Task[]>([
    { id: 1, column: 'todo', title: 'Call the bank' },
    { id: 2, column: 'todo', title: 'Send the March invoices' },
    { id: 3, column: 'done', title: 'Renew the domain' },
]);

let saved = tasks.value;

async function save({ card, to, index, cards }: XKanbanMove<Task>) {
    try {
        await saveMove(card.id, to, index);
        saved = cards;
    } catch {
        tasks.value = saved;
        toast.error(`${card.title} could not be moved`, { description: 'Try again in a moment.' });
    }
}

/** Stands in for a request, such as router.patch(`/tasks/${id}/move`). */
async function saveMove(id: number, column: string | number, position: number) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (column === 'todo') throw new Error(`Task ${id} cannot go back to place ${position + 1} of To do`);
}
</script>

<template>
    <XKanban v-model="tasks" :columns="columns" label="Tasks" :column-width="220" @move="save" />
</template>
