<script setup lang="ts">
import { ref } from 'vue';
import { XUserSelect } from '@/components/x/user-select';
import { people } from '../media';

const manager = ref(1);

const staff = [
    { value: 1, label: 'Ada Okafor', description: 'Engineering', image: people.ada.src },
    { value: 2, label: 'Tunde Bello', description: 'Operations', image: people.tunde.src },
    { value: 3, label: 'Chioma Eze', description: 'Research', image: people.chioma.src },
];
</script>

<template>
    <div class="w-full max-w-xs"><XUserSelect v-model="manager" label="Manager" :options="staff" clearable /></div>
</template>
