<script setup lang="ts">
import { Wallet } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XKpiPeriodTile } from '@/components/x/kpi-period-tile';

const period = ref('month');

const periods = [
    { value: 'today', label: 'Sales today' },
    { value: 'month', label: 'Sales this month' },
    { value: 'year', label: 'Sales this year' },
];

const sales: Record<string, string> = { today: '$420', month: '$48,200', year: '$512,900' };
const value = computed(() => sales[period.value]!);
</script>

<template>
    <XKpiPeriodTile v-model:period="period" class="w-full max-w-xs" :icon="Wallet" :periods="periods" :value="value" />
</template>
