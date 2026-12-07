<script setup lang="ts">
import { Building2, FileText, Users } from '@lucide/vue';
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('details');

const items = [
    { value: 'details', label: 'Details', icon: Building2 },
    { value: 'files', label: 'Files', icon: FileText, count: 3 },
    { value: 'people', label: 'People', icon: Users },
];
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-8">
        <XTabs v-model="tab" label="Customer" :items="items">
            <template #details>Acme Ltd has been a customer since 2024.</template>
            <template #files>Three files were added this month.</template>
            <template #people>Ada and Grace look after this customer.</template>
        </XTabs>
        <XTabs v-model="tab" label="Customer, underlined" variant="underline" :items="items">
            <template #details>The same tabs, with a line.</template>
            <template #files>The same tabs, with a line.</template>
            <template #people>The same tabs, with a line.</template>
        </XTabs>
    </div>
</template>
