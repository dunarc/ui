<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('orders');
const items = [
    { value: 'orders', label: 'Orders' },
    { value: 'products', label: 'Products' },
    { value: 'payouts', label: 'Payouts', disabled: true, hint: 'Add a bank account first' },
];
</script>

<template>
    <XTabs v-model="tab" :items="items" label="Shop">
        <template #orders>Five orders are waiting to be packed.</template>
        <template #products>48 products are on sale.</template>
        <template #payouts>Payouts arrive every Friday.</template>
    </XTabs>
</template>
