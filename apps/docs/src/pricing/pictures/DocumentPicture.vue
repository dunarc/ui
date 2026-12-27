<script setup lang="ts">
import { Image, Signature, Table, Type } from '@dunarc/icons';
import SelectedBox from './SelectedBox.vue';

const blocks = [
    { name: 'Text', icon: Type },
    { name: 'Table', icon: Table },
    { name: 'Picture', icon: Image },
    { name: 'Signature', icon: Signature },
];
const rows = [
    { name: 'Website design', price: '$1,200' },
    { name: 'Hosting', price: '$180' },
];
const field = 'rounded-sm bg-info-ink/15 px-1 font-medium text-info-ink';
</script>

<!-- Blocks on the left go on the page. The blue names are fields that the app fills in. -->
<template>
    <div class="absolute inset-x-4 top-6 bottom-0 flex justify-center gap-4 text-xs">
        <div class="grid w-27 shrink-0 content-start gap-2">
            <p v-for="(block, index) in blocks" :key="block.name" :class="['flex h-10 items-center gap-2 rounded-md border bg-card px-2.5 font-medium', index === 1 ? 'border-(--glow)' : 'border-border']"><component :is="block.icon" class="size-4 text-muted-foreground" />{{ block.name }}</p>
        </div>
        <div class="min-w-0 max-w-66 flex-1 rounded-t-md border border-b-0 border-border bg-card p-4.5">
            <p class="text-lg leading-tight font-semibold tracking-[-0.03em]">Invoice</p>
            <p class="mt-2.5 text-muted-foreground">To <span :class="field">Customer name</span></p>
            <p class="mt-1.5 text-muted-foreground">Due <span :class="field">Due date</span></p>
            <div class="relative mt-6">
                <SelectedBox />
                <p v-for="row in rows" :key="row.name" class="flex justify-between border-b border-border py-1.75"><span>{{ row.name }}</span><span>{{ row.price }}</span></p>
                <p class="flex justify-between pt-1.75 font-semibold"><span>Total</span><span :class="field">Total</span></p>
            </div>
        </div>
    </div>
</template>
