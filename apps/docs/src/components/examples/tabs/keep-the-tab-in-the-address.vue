<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('details');
const items = [
    { value: 'details', label: 'Details' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'notes', label: 'Notes' },
];

onMounted(() => {
    const asked = new URLSearchParams(window.location.search).get('tab');

    if (items.some((item) => item.value === asked)) {
        tab.value = asked!;
    }
});

watch(tab, (value) => {
    const url = new URL(window.location.href);

    url.searchParams.set('tab', value);
    history.replaceState(history.state, '', url);
});
</script>

<template>
    <XTabs v-model="tab" :items="items" label="Customer">
        <template #details>Ada Okafor, a customer since 2024.</template>
        <template #invoices>Twelve invoices, all paid.</template>
        <template #notes>Three notes from the sales team.</template>
    </XTabs>
</template>
