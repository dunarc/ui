<script setup lang="ts">
import { XBadge } from '@/components/x/badge';
import SelectedBox from './SelectedBox.vue';

const box = 'grid h-11 place-items-center rounded-lg border border-border-strong bg-card px-5 text-sm font-medium';
</script>

<!-- Drawn, not the real components, so nothing here takes the keyboard. -->
<template>
    <div class="absolute inset-0 flex items-center justify-center gap-11 @max-xl:gap-8 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[20px_20px]">
        <div class="grid gap-3.5">
            <div class="relative mb-2"><SelectedBox /><p :class="[box, 'border-transparent bg-primary text-primary-foreground']">Save changes</p></div>
            <p :class="box">Cancel</p>
            <p :class="[box, 'text-muted-foreground']">Delete</p>
        </div>
        <div class="grid w-57.5 gap-3.5 @max-lg:hidden">
            <p class="flex h-11 items-center rounded-lg border border-border-strong bg-card px-5 text-sm text-muted-foreground">Email address</p>
            <div class="grid gap-1.75 rounded-lg border border-border bg-card p-4"><p class="font-semibold">Team plan</p><p class="text-muted-foreground">Five people, one licence</p><span class="mt-1.5 h-1.5 rounded-full bg-muted"><span class="block h-full w-3/5 rounded-full bg-primary" /></span></div>
        </div>
        <div class="grid justify-items-start gap-3.5">
            <span class="flex h-6.5 w-11.5 justify-end rounded-full bg-primary p-0.75"><span class="aspect-square h-full rounded-full bg-primary-foreground" /></span>
            <XBadge tone="success" class="h-6.5 px-2.75">Paid</XBadge><XBadge tone="warning" class="h-6.5 px-2.75">Waiting</XBadge>
        </div>
    </div>
</template>
