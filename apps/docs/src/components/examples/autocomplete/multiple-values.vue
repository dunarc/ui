<script setup lang="ts">
import { ref } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';

const people = ref(['ada@example.com', 'sara@example.com']);
const team = [
    { value: 'tunde', label: 'tunde@example.com', description: 'Tunde Bello' },
    { value: 'noor', label: 'noor@example.com', description: 'Noor Malik' },
    { value: 'ada', label: 'ada@example.com', description: 'Ada Lovelace' },
    { value: 'sara', label: 'sara@example.com', description: 'Sara Lindqvist' },
];
</script>

<template>
    <div class="w-full max-w-sm">
        <XAutocomplete v-model="people" multiple label="Invite people" :options="team" placeholder="Name or email" />
    </div>
</template>
