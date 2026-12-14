<script setup lang="ts">
import { XStarSwarm } from '@/components/x/star-swarm';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarSwarm class="text-primary" :size="3" :glow="25" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">Larger stars with a wider glow.</p>
    </section>
</template>
