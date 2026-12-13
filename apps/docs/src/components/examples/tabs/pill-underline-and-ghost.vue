<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('overview');
const variants = ['pill', 'underline', 'ghost'] as const;
const items = [
    { value: 'overview', label: 'Overview' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'files', label: 'Files' },
];
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-8">
        <XTabs v-for="variant in variants" :key="variant" v-model="tab" :items="items" :label="`Account, ${variant}`" :variant="variant">
            <template #overview>Paid on time for 14 months.</template>
            <template #invoices>Two invoices are due this week.</template>
            <template #files>The contract and two receipts.</template>
        </XTabs>
    </div>
</template>
