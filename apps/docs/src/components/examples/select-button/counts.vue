<script setup lang="ts">
import { ref } from 'vue';
import { XSelectButton } from '@/components/x/select-button';

const kind = ref('all');
const kinds = [
    { value: 'all', label: 'All', count: 18 },
    { value: 'comments', label: 'Comments', count: 6 },
    { value: 'changes', label: 'Changes', count: 9 },
    { value: 'files', label: 'Files', count: 3 },
];
</script>

<template>
    <XSelectButton v-model="kind" aria-label="Show" :options="kinds" />
</template>
