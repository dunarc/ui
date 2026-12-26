<script setup lang="ts">
import { ArrowDown, ArrowUp, Brain, ChevronRight, CircleCheck, CircleHelp, Close, Code, Copy, FileSheet, FileText, Loader, Plus, Refresh, Search, SquarePen, ShieldQuestion, ThumbsDown, ThumbsUp } from '@dunarc/icons';

defineProps<{ name: string }>();
</script>

<template>
    <span v-if="name === 'ai-chat'" class="flex w-4/5 flex-col gap-2.5 text-start text-[0.8125rem]">
        <span class="self-end rounded-[1rem] rounded-ee-sm bg-muted px-3.5 py-2">Who still owes us?</span>
        <span>Three customers owe <strong class="font-semibold">$4,400.00</strong>.</span>
        <span class="flex items-center justify-between rounded-pill border border-border bg-card py-1.5 ps-3.5 pe-1.5 text-muted-foreground">Ask anything<span class="flex size-7 items-center justify-center rounded-pill bg-primary text-primary-foreground"><ArrowUp class="size-3.5" :stroke-width="1.75" /></span></span>
    </span>
    <span v-else-if="name === 'chat-actions'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span>Three customers owe $4,400.00.</span>
        <span class="flex gap-3.5 text-muted-foreground"><Copy class="size-4" :stroke-width="1.5" /><Refresh class="size-4" :stroke-width="1.5" /><ThumbsUp class="size-4 text-foreground" :stroke-width="1.5" /><ThumbsDown class="size-4" :stroke-width="1.5" /></span>
    </span>
    <span v-else-if="name === 'chat-artifact'" class="flex w-4/5 overflow-hidden rounded-card border border-border bg-card text-start text-[0.8125rem]">
        <span class="flex w-2/5 flex-col justify-end gap-2 p-2.5"><span class="h-4 w-4/5 self-end rounded-lg rounded-ee-sm bg-muted" /><span class="flex items-center gap-1.5 rounded-lg border border-foreground p-1.5 text-xs font-medium"><Code class="size-3.5 shrink-0" :stroke-width="1.5" />Page</span></span>
        <span class="flex flex-1 flex-col border-s border-border"><span class="flex items-center justify-between border-b border-border px-2.5 py-2 text-xs"><span class="font-semibold">Page</span><span class="text-muted-foreground">3 of 3</span></span><span class="flex flex-col gap-1.5 bg-muted p-3"><span class="flex flex-col gap-1.5 rounded-md bg-card p-2.5"><span class="h-2 w-4/5 rounded-pill bg-foreground" /><span class="h-1.5 w-full rounded-pill bg-border" /><span class="mt-0.5 h-3.5 w-1/2 rounded-sm bg-success-ink" /></span></span></span>
    </span>
    <span v-else-if="name === 'chat-attachments'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span class="flex items-center gap-2 rounded-xl border border-border bg-card p-1.5 pe-2"><FileText class="m-2 size-4.5" :stroke-width="1.5" /><span class="flex flex-1 flex-col leading-tight"><span class="font-medium">contract.pdf</span><span class="text-xs text-muted-foreground">1.2 MB</span></span><Close class="size-3.5 text-muted-foreground" :stroke-width="1.5" /></span>
        <span class="flex items-center gap-2 rounded-xl border border-border bg-card p-1.5 pe-2"><FileSheet class="m-2 size-4.5" :stroke-width="1.5" /><span class="flex flex-1 flex-col leading-tight"><span class="font-medium">prices.xlsx</span><span class="text-xs text-muted-foreground">84 KB</span></span><Close class="size-3.5 text-muted-foreground" :stroke-width="1.5" /></span>
    </span>
    <span v-else-if="name === 'chat-confirmation'" class="flex w-4/5 flex-col gap-2.5 rounded-card border border-border bg-card p-3.5 text-start text-[0.8125rem]">
        <span class="flex items-center gap-2 font-semibold"><ShieldQuestion class="size-4" :stroke-width="1.5" />Send 3 reminders?</span>
        <span class="flex gap-2"><span class="rounded-lg bg-primary px-3 py-1 text-primary-foreground">Send</span><span class="px-2 py-1 text-muted-foreground">Cancel</span></span>
    </span>
    <span v-else-if="name === 'chat-conversation'" class="relative flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span class="self-end rounded-[1rem] rounded-ee-sm bg-muted px-3 py-1.5">Who pays late?</span>
        <span>Blue Harbour, by nine days.</span>
        <span class="self-end rounded-[1rem] rounded-ee-sm bg-muted px-3 py-1.5">Draft a reminder</span>
        <span class="absolute -bottom-3 left-1/2 flex size-7 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-card"><ArrowDown class="size-3.5" :stroke-width="1.5" /></span>
    </span>
    <span v-else-if="name === 'chat-history'" class="flex w-3/5 flex-col gap-0.5 rounded-card border border-border bg-card p-2 text-start text-[0.8125rem]">
        <span class="mb-1.5 flex items-center justify-center gap-1.5 rounded-lg bg-primary py-1.5 font-medium text-primary-foreground"><SquarePen class="size-3.5" :stroke-width="1.5" />New chat</span>
        <span class="px-2 text-xs text-muted-foreground">Today</span>
        <span class="truncate rounded-lg bg-muted px-2 py-1 font-medium">Letter to the landlord</span>
        <span class="flex items-center gap-2 px-2 py-1"><span class="flex-1 truncate">Opening hours</span><span class="size-1.5 rounded-pill bg-info-ink" /></span>
    </span>
    <span v-else-if="name === 'chat-message'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span class="flex items-center gap-1.5 text-muted-foreground"><Search class="size-3.5" :stroke-width="1.5" />Search invoices<span class="ms-auto text-success-ink">Done</span></span>
        <span>Three customers owe <strong class="font-semibold">$4,400.00</strong>. <span class="rounded-pill bg-muted px-1.5 text-xs">1</span></span>
    </span>
    <span v-else-if="name === 'chat-plan'" class="flex w-4/5 flex-col gap-1.5 text-start text-[0.8125rem]">
        <span class="mb-0.5 flex justify-between font-semibold">Close November<span class="font-normal text-muted-foreground">2 of 3</span></span>
        <span class="flex items-center gap-2 text-muted-foreground"><CircleCheck class="size-4" :stroke-width="1.5" />Match payments</span>
        <span class="flex items-center gap-2 text-muted-foreground"><CircleCheck class="size-4" :stroke-width="1.5" />Find unpaid invoices</span>
        <span class="flex items-center gap-2"><Loader class="size-4" :stroke-width="1.5" />Write the reminders</span>
    </span>
    <span v-else-if="name === 'chat-prompt'" class="flex w-4/5 flex-col gap-3 rounded-[1.25rem] border border-border bg-card p-3 text-start text-[0.8125rem]">
        <span class="text-muted-foreground">Ask anything</span>
        <span class="flex items-center justify-between"><Plus class="size-4" :stroke-width="1.5" /><span class="flex size-7 items-center justify-center rounded-pill bg-primary text-primary-foreground"><ArrowUp class="size-3.5" :stroke-width="1.75" /></span></span>
    </span>
    <span v-else-if="name === 'chat-question'" class="flex w-4/5 flex-col gap-2 rounded-card border border-border bg-card p-3.5 text-start text-[0.8125rem]">
        <span class="flex items-center gap-2 font-semibold"><CircleHelp class="size-4" :stroke-width="1.5" />Which currency?</span>
        <span class="flex items-center gap-2 rounded-lg border border-ring px-2.5 py-1.5 font-medium inset-ring inset-ring-ring"><span class="flex size-3.5 items-center justify-center rounded-full bg-primary"><span class="size-1.5 rounded-full bg-primary-foreground" /></span>Naira</span>
        <span class="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5"><span class="size-3.5 rounded-full border border-border-strong" />US dollar</span>
    </span>
    <span v-else-if="name === 'chat-reasoning'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span class="flex items-center gap-1.5 text-muted-foreground"><Brain class="size-4" :stroke-width="1.5" />Thought for 4 seconds<ChevronRight class="size-3.5 rotate-90" :stroke-width="1.5" /></span>
        <span class="border-s-2 border-border ps-3 text-muted-foreground">Look for invoices past their due date, then add them up.</span>
    </span>
    <span v-else-if="name === 'chat-response'" class="flex w-4/5 flex-col gap-1.5 text-start text-[0.8125rem]">
        <span>Send reminders to <strong class="font-semibold">two customers</strong>:</span>
        <span class="ps-3">1. Blue Harbour</span>
        <span class="ps-3">2. Acme Ltd</span>
        <span class="rounded-md bg-muted px-2 py-1 font-mono text-xs">Invoice::unpaid()->get();</span>
    </span>
    <span v-else-if="name === 'chat-sources'" class="flex w-4/5 flex-col gap-2.5 text-start text-[0.8125rem]">
        <span>Blue Harbour owes the most. <span class="rounded-pill bg-muted px-1.5 text-xs">1</span></span>
        <span class="flex flex-wrap gap-1.5"><span class="rounded-pill border border-border bg-card px-2.5 py-1">1. Unpaid invoices</span><span class="rounded-pill border border-border bg-card px-2.5 py-1">2. Balances</span></span>
    </span>
    <span v-else-if="name === 'chat-suggestions'" class="flex w-4/5 flex-wrap justify-center gap-1.5 text-[0.8125rem]">
        <span class="rounded-pill border border-border bg-card px-3 py-1.5">Draft a reminder</span>
        <span class="rounded-pill border border-border bg-card px-3 py-1.5">Who pays late?</span>
        <span class="rounded-pill border border-border bg-card px-3 py-1.5">Show it by month</span>
    </span>
    <span v-else-if="name === 'chat-versions'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span>From 1 February, delivery costs <strong class="font-semibold">₦2,500</strong>.</span>
        <span class="flex items-center gap-3.5 text-muted-foreground"><Copy class="size-4" :stroke-width="1.5" /><Refresh class="size-4" :stroke-width="1.5" /><span class="flex items-center gap-1.5 tabular-nums"><ChevronRight class="size-3.5 rotate-180" :stroke-width="1.5" />2 of 3<ChevronRight class="size-3.5" :stroke-width="1.5" /></span></span>
    </span>
    <span v-else-if="name === 'chat-tool'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]">
        <span class="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2"><Search class="size-4" :stroke-width="1.5" /><span class="flex-1 font-medium">Search invoices</span><span class="text-success-ink">Done</span></span>
        <span class="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2"><Loader class="size-4" :stroke-width="1.5" /><span class="flex-1 font-medium">Write reminders</span><span class="text-muted-foreground">Running</span></span>
    </span>
</template>
