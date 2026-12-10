<script setup lang="ts">
import { LayoutGrid, List } from '@dunarc/icons';
import { ref } from 'vue';
import { XSelectButton } from '@/components/x/select-button';

const period = ref(30);
const view = ref('grid');

const periods = [
    { value: 7, label: '7 days' },
    { value: 30, label: '30 days' },
    { value: 90, label: '90 days' },
];

const views = [
    { value: 'grid', label: 'Grid', icon: LayoutGrid },
    { value: 'list', label: 'List', icon: List },
];
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XSelectButton v-model="period" label="Period" :options="periods" block />
        <XSelectButton v-model="view" label="View" :options="views" />
    </div>
</template>
