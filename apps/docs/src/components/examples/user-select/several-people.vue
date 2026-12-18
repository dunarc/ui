<script setup lang="ts">
import { ref } from 'vue';
import { XUserSelect } from '@/components/x/user-select';

const members = ref(['zainab', 'kofi']);
const people = [
    { value: 'zainab', label: 'Zainab Musa', description: 'Designer' },
    { value: 'kofi', label: 'Kofi Mensah', description: 'Engineer' },
    { value: 'ifeoma', label: 'Ifeoma Obi', description: 'Researcher' },
    { value: 'tunde', label: 'Tunde Bakare', description: 'Writer' },
];
</script>

<template>
    <XUserSelect v-model="members" label="Members" :options="people" multiple placeholder="Add people" />
</template>
