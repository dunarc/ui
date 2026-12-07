<script setup lang="ts">
import { XCard } from '@/components/x/card';
import { XBarChart, XDonutChart, XLineChart } from '@/components/x/chart';
import { formatMoney } from '@/components/x/money';

const months = [
    { month: 'Jul', paid: 312000, due: 78000 },
    { month: 'Aug', paid: 358000, due: 96000 },
    { month: 'Sep', paid: 341000, due: 60000 },
    { month: 'Oct', paid: 420000, due: 90000 },
    { month: 'Nov', paid: 510000, due: 60000 },
    { month: 'Dec', paid: 482000, due: 72000 },
];

const sources = [
    { label: 'Search', value: 58 },
    { label: 'Referral', value: 34 },
    { label: 'Events', value: 21 },
];

const money = (value: number) => formatMoney(value, 'USD');
const short = (value: number) => formatMoney(value, 'USD', true);
</script>

<template>
    <div class="grid w-full gap-4 sm:grid-cols-2 *:min-w-0">
        <XCard class="sm:col-span-2" title="Revenue" title-as="h3">
            <XLineChart area label="Revenue by month" x="month" :height="200" :data="months" :series="[{ key: 'paid', label: 'Paid' }]" :format="money" :format-axis="short" />
        </XCard>
        <XCard title="Invoices" title-as="h3">
            <XBarChart
                stacked
                label="Invoices by month"
                x="month"
                :height="200"
                :data="months"
                :series="[{ key: 'paid', label: 'Paid' }, { key: 'due', label: 'Due' }]"
                :format="money"
                :format-axis="short"
            />
        </XCard>
        <XCard title="Sources" title-as="h3"><XDonutChart label="Customers by source" :items="sources" /></XCard>
    </div>
</template>
