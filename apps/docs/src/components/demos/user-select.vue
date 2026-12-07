<script setup lang="ts">
import { ref } from 'vue';
import { XUserSelect } from '@/components/x/user-select';

const manager = ref(1);

const people = [
    { value: 1, label: 'Ada Lovelace', description: 'Engineering' },
    { value: 2, label: 'Grace Hopper', description: 'Operations' },
    { value: 3, label: 'Katherine Johnson', description: 'Research' },
];
</script>

<template>
    <div class="w-full max-w-xs"><XUserSelect v-model="manager" label="Manager" :options="people" clearable /></div>
</template>
