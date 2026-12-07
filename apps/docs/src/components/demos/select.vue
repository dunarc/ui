<script setup lang="ts">
import { ref } from 'vue';
import { XSelect } from '@/components/x/select';

const status = ref('open');
const skills = ref(['design', 'vue']);

const statuses = [
    { value: 'open', label: 'Open' },
    { value: 'waiting', label: 'Waiting', description: 'Needs a reply from the client' },
    { value: 'closed', label: 'Closed' },
];

const skillOptions = [
    { value: 'design', label: 'Product design', group: 'Design' },
    { value: 'brand', label: 'Branding', group: 'Design' },
    { value: 'vue', label: 'Vue', group: 'Code' },
    { value: 'laravel', label: 'Laravel', group: 'Code', keywords: 'php' },
];
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XSelect v-model="status" label="Status" :options="statuses" clearable />
        <XSelect v-model="skills" label="Skills" :options="skillOptions" multiple filter display="chips" />
    </div>
</template>
