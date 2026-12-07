<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
import { XInput } from '@/components/x/input';
import { XKpiTile } from '@/components/x/kpi-tile';
import { XStatusBadge, type XStatus } from '@/components/x/status-badge';
import { XSwitch } from '@/components/x/switch';
import MiniLine from '../home/MiniLine.vue';

const name = ref('Acme Ltd');
const email = ref('hello@acme.com');
const receipts = ref(true);

const invoices: { number: string; customer: string; status: XStatus; total: string }[] = [
    { number: 'INV-1034', customer: 'Acme Ltd', status: { label: 'Paid', colour: 'success' }, total: '$125.00' },
    { number: 'INV-1033', customer: 'Northwind Traders', status: { label: 'Sent', colour: 'info' }, total: '$840.00' },
    { number: 'INV-1032', customer: 'Lagos Print House', status: { label: 'Overdue', colour: 'danger' }, total: '$2,310.00' },
    { number: 'INV-1031', customer: 'Blue Harbour', status: { label: 'Draft', colour: 'neutral' }, total: '$96.50' },
];
</script>

<!-- Real components, wearing the visitor's theme and not the site's. -->
<template>
    <div class="theme-scope grid grid-cols-[repeat(auto-fit,minmax(min(100%,18.75rem),1fr))] content-start gap-4 bg-background font-sans text-foreground *:min-w-0">
        <XKpiTile variant="hero" label="Sales this month" value="$48,200" :trend="{ direction: 'up', label: '18% from November' }" />
        <XKpiTile label="Customers" :value="128" :trend="{ direction: 'up', label: '12% from last month' }" />
        <XCard class="col-span-full" title="Revenue"><MiniLine class="h-47.5" /></XCard>
        <XCard title="Edit customer">
            <div class="flex flex-col gap-5">
                <XInput v-model="name" label="Name" autocomplete="off" />
                <XInput v-model="email" label="Email" autocomplete="off" />
                <XSwitch v-model="receipts" label="Email receipts" />
                <XButton block>Save changes</XButton>
            </div>
        </XCard>
        <XCard title="Invoices">
            <ul class="mb-5 text-[0.8125rem]">
                <li v-for="invoice in invoices" :key="invoice.number" class="grid min-h-11.5 grid-cols-[4.25rem_minmax(0,1fr)_auto_4.25rem] items-center gap-2.5 border-t border-border">
                    <span class="text-muted-foreground">{{ invoice.number }}</span><span class="truncate">{{ invoice.customer }}</span><XStatusBadge hide-icon size="sm" :status="invoice.status" /><span class="text-end tabular-nums">{{ invoice.total }}</span>
                </li>
            </ul>
            <XButton block severity="secondary">New invoice</XButton>
        </XCard>
    </div>
</template>
