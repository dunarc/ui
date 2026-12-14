<script setup lang="ts">
import { XHorizonGrid } from '@/components/x/horizon-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHorizonGrid class="text-primary" :opacity="0.35" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">The lines take the primary colour.</p>
    </section>
</template>
