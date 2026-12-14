<script setup lang="ts">
import { XHorizonGrid } from '@/components/x/horizon-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHorizonGrid :size="40" :speed="0.5" />
        <h2 class="text-3xl font-semibold">Moving faster</h2>
        <p class="max-w-md text-muted-foreground">Smaller squares that roll twice as fast.</p>
    </section>
</template>
