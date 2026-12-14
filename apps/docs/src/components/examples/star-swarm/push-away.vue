<script setup lang="ts">
import { XStarSwarm } from '@/components/x/star-swarm';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarSwarm pull="repel" :strength="120" :reach="140" />
        <h2 class="text-3xl font-semibold">Make some room</h2>
        <p class="max-w-md text-muted-foreground">The stars scatter as the pointer comes near.</p>
    </section>
</template>
