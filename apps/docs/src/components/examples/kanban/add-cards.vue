<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn } from '@/components/x/kanban';

const columns: XKanbanColumn[] = [
    { id: 'ideas', label: 'Ideas' },
    { id: 'planned', label: 'Planned' },
];

const cards = ref([{ id: 1, column: 'ideas', title: 'A referral programme' }]);
let next = 2;

function add(column: XKanbanColumn) {
    cards.value = [...cards.value, { id: next, column: String(column.id), title: `Idea ${next}` }];
    next++;
}
</script>

<template>
    <XKanban v-model="cards" :columns="columns" label="Ideas" :column-width="220" addable @add="add">
        <template #empty>Nothing here yet. Press + to add one.</template>
    </XKanban>
</template>
