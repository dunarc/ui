<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('details');
const items = ['Details', 'Invoices', 'Notes', 'Files', 'Orders', 'Payments', 'Activity'].map((label) => ({ value: label.toLowerCase(), label }));
</script>

<template>
    <div class="w-full max-w-72">
        <XTabs v-model="tab" :items="items" label="Customer" variant="underline">
            <template v-for="item in items" :key="item.value" #[item.value]>{{ item.label }} for Ada Okafor.</template>
        </XTabs>
    </div>
</template>
