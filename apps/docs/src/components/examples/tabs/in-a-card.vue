<script setup lang="ts">
import { ref } from 'vue';
import { XCard } from '@/components/x/card';
import { XTabs } from '@/components/x/tabs';

const tab = ref('preview');
const items = [
    { value: 'preview', label: 'Preview' },
    { value: 'payments', label: 'Payments' },
    { value: 'history', label: 'History' },
];
</script>

<template>
    <XCard class="w-full max-w-md" flush>
        <XTabs v-model="tab" :items="items" label="Invoice" variant="underline" list-class="bg-muted/50 px-5" class="[&_[role=tabpanel]]:p-5">
            <template #preview>Invoice 0042 for ₦250,000, due on 30 June.</template>
            <template #payments>₦100,000 paid by bank transfer on 12 June.</template>
            <template #history>Sent on 1 June, opened on 2 June.</template>
        </XTabs>
    </XCard>
</template>
