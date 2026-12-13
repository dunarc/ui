<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const period = ref('week');
const items = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
];
</script>

<template>
    <XTabs v-model="period" class="w-full max-w-sm" :items="items" label="Period" block>
        <template #day>₦120,000 in sales today.</template>
        <template #week>₦840,000 in sales this week.</template>
        <template #month>₦3.6M in sales this month.</template>
        <template #year>₦41M in sales this year.</template>
    </XTabs>
</template>
