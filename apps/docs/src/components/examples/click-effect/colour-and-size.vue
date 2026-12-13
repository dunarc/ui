<script setup lang="ts">
import { XClickEffect } from '@/components/x/click-effect';

const tile = 'flex size-32 items-center justify-center rounded-card border border-border bg-card p-4 text-center text-sm text-muted-foreground select-none';
</script>

<template>
    <div class="flex flex-wrap justify-center gap-4">
        <XClickEffect :class="tile">The brand colour, 48 pixels</XClickEffect>
        <XClickEffect color="var(--success-ink)" :size="96" :class="tile">Green, 96 pixels</XClickEffect>
        <XClickEffect variant="burst" color="var(--chart-2)" :size="120" :class="tile">Orange sparks, 120 pixels</XClickEffect>
    </div>
</template>
