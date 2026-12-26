<script setup lang="ts">
import { Bell, ChevronsRight, CircleCheck, Inbox, SmilePlus, TriangleAlert } from '@dunarc/icons';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XChip } from '@/components/x/chip';
import { XGauge } from '@/components/x/gauge';
import { XLoader } from '@/components/x/loaders';
import { XProgress } from '@/components/x/progress';
import { XSkeleton } from '@/components/x/skeleton';
import { XStatusBadge } from '@/components/x/status-badge';

defineProps<{ name: string }>();
</script>

<template>
    <span v-if="name === 'alert'" class="flex items-center gap-2.5 rounded-lg bg-warning/15 px-4 py-3 text-[0.8125rem] font-medium"><TriangleAlert class="size-4 text-warning-ink" :stroke-width="1.5" />Your trial ends on Friday</span>
    <span v-else-if="name === 'badge'" class="flex gap-2"><XBadge>Draft</XBadge><XBadge tone="info">New</XBadge><XBadge tone="danger" variant="solid">3</XBadge></span>
    <span v-else-if="name === 'chip'" class="flex gap-2"><XChip label="Design" removable /><XChip label="Laravel" removable /></span>
    <span v-else-if="name === 'confirm'" class="flex flex-col gap-3.5 rounded-card border border-border bg-card p-3.5 text-start"><span class="text-[0.9375rem] font-semibold">Are you sure?</span><XButton size="xs" severity="danger">Delete invoice</XButton></span>
    <span v-else-if="name === 'confirm-popup'" class="relative flex items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-2.5 text-[0.8125rem] font-medium before:absolute before:start-1/2 before:-top-1.5 before:size-2.75 before:-translate-x-1/2 before:rotate-45 before:border-s before:border-t before:border-border before:bg-card">Remove item?<XButton size="xs" severity="danger">Remove</XButton></span>
    <span v-else-if="name === 'emoji-reactions'" class="flex gap-1.5 text-sm font-medium *:flex *:h-8.5 *:items-center *:gap-1.5 *:rounded-pill *:border *:px-2.5"><span class="border-border bg-card">🚀 3</span><span class="border-foreground bg-muted">🔥 2</span><span class="border-border bg-card text-muted-foreground"><SmilePlus class="size-4.5" :stroke-width="1.5" /></span></span>
    <span v-else-if="name === 'empty-overlay'" class="relative flex w-3/5 flex-col gap-2.5"><span v-for="row in 4" :key="row" class="h-5 rounded-md bg-muted" /><span class="absolute inset-0 flex items-center justify-center bg-linear-to-b from-transparent to-card font-medium">No sales yet</span></span>
    <span v-else-if="name === 'empty-state'" class="flex flex-col items-center gap-2.5"><Inbox class="size-6 text-muted-foreground" :stroke-width="1.5" />No customers yet</span>
    <span v-else-if="name === 'gauge'" class="w-36"><XGauge :value="72" label="Example" tone="success" /></span>
    <XLoader v-else-if="name === 'loaders'" size="lg" />
    <span v-else-if="name === 'notifications'" class="flex flex-col items-end gap-2.5"><span class="relative inline-flex size-9 items-center justify-center rounded-button border border-border"><Bell class="size-4" :stroke-width="1.5" /><span class="absolute -top-1.5 -right-1.5 flex size-4.5 items-center justify-center rounded-full bg-destructive text-[0.625rem] font-semibold text-destructive-foreground ring-2 ring-card">3</span></span><span class="flex w-52 items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 text-start text-xs"><span class="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[0.625rem] font-medium">TB</span><span class="min-w-0 flex-1 leading-4"><strong class="font-semibold">Tunde Bello</strong> mentioned you</span><span class="size-1.5 shrink-0 rounded-full bg-info-ink" /></span></span>
    <span v-else-if="name === 'progress'" class="w-3/5"><XProgress :value="64" label="Example" /></span>
    <span v-else-if="name === 'skeleton'" class="flex w-3/5 items-center gap-3"><XSkeleton still shape="circle" /><span class="flex flex-1 flex-col gap-2.5"><XSkeleton still /><XSkeleton still class="w-2/3" /></span></span>
    <span v-else-if="name === 'slide-confirm'" class="relative flex h-11 w-4/5 items-center justify-center rounded-pill border border-border bg-muted text-[0.8125rem] font-medium"><span class="absolute start-1 flex size-8.5 items-center justify-center rounded-full bg-primary text-primary-foreground"><ChevronsRight class="size-4" :stroke-width="1.5" /></span>Slide to pay</span>
    <span v-else-if="name === 'status-badge'" class="flex gap-2"><XStatusBadge :status="{ label: 'Paid', colour: 'success' }" /><XStatusBadge :status="{ label: 'Overdue', colour: 'danger' }" /></span>
    <span v-else-if="name === 'toast'" class="flex items-center gap-2.5 rounded-lg bg-foreground px-4 py-3 text-[0.8125rem] font-medium text-background"><CircleCheck class="size-4" :stroke-width="1.5" />Invoice sent</span>
</template>
