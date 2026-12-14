<script setup lang="ts">
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid :count="12" :duration="6" :pause="2" fade="edges" />
        <h2 class="text-3xl font-semibold">Slow and steady</h2>
        <p class="max-w-md text-muted-foreground">Fewer squares with a longer glow feel calm.</p>
    </section>
</template>
