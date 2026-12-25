<script setup lang="ts">
import { Receipt, StickyNote, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('details');
const items = [
    { value: 'details', label: 'Details', icon: User },
    { value: 'invoices', label: 'Invoices', icon: Receipt, count: 12 },
    { value: 'notes', label: 'Notes', icon: StickyNote, count: 3, countTone: 'primary' as const },
];
</script>

<template>
    <XTabs v-model="tab" class="w-full max-w-md" :items="items" label="Customer" variant="underline">
        <template #details>Ada Okafor, a customer since 2024.</template>
        <template #invoices>Twelve invoices, all paid.</template>
        <template #notes>Three notes from the sales team.</template>
    </XTabs>
</template>
