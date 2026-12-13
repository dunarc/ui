<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XTourHint } from '@/components/x/tour';

const orders = [
    { name: 'Amaka Obi', items: '3 items', total: '₦24,500', status: 'Paid' },
    { name: 'Tunde Bakare', items: '1 item', total: '₦8,200', status: 'Waiting' },
    { name: 'Zainab Musa', items: '5 items', total: '₦61,000', status: 'Paid' },
];
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-3 rounded-card border border-border bg-card p-4 text-sm">
        <div class="flex flex-wrap items-center gap-2">
            <p class="me-auto text-base font-semibold">Orders</p>
            <XInput id="orders-search" size="sm" placeholder="Search" aria-label="Search orders" class="w-36" />
            <XButton id="orders-filters" size="sm" severity="secondary">Filters</XButton>
            <XButton id="orders-export" size="sm" severity="secondary">Export</XButton>
        </div>
        <div v-for="order in orders" :key="order.name" class="flex items-center gap-3 border-t border-border pt-3">
            <span class="flex-1 font-medium">{{ order.name }}</span>
            <span class="text-muted-foreground max-sm:hidden">{{ order.items }}</span>
            <span class="tabular-nums">{{ order.total }}</span>
        </div>
    </div>
    <XTourHint target="#orders-search" title="Search" text="Find an order by name or number." group="orders" />
    <XTourHint target="#orders-filters" title="Filters" text="Narrow the list by status or date." group="orders" />
    <XTourHint target="#orders-export" title="Export" text="A spreadsheet of the orders you see." group="orders" />
</template>
