<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn, type XKanbanMove } from '@/components/x/kanban';

const columns: XKanbanColumn[] = [
    { id: 'draft', label: 'Draft' },
    { id: 'review', label: 'Review' },
    { id: 'published', label: 'Published' },
];

const posts = ref([
    { id: 1, column: 'draft', title: 'How we price our plans' },
    { id: 2, column: 'review', title: 'Ten years of Lagos tech' },
    { id: 3, column: 'published', title: 'Our first year' },
]);

function canMove({ from, to }: XKanbanMove) {
    return !(from === 'draft' && to === 'published');
}
</script>

<template>
    <XKanban v-model="posts" :columns="columns" label="Posts" :column-width="200" :can-move="canMove" />
</template>
