<script setup lang="ts">
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid :size="24" :count="50" :square-opacity="0.25" class="text-primary" fade="center" />
        <h2 class="text-3xl font-semibold">A busy floor</h2>
        <p class="max-w-md text-muted-foreground">More, smaller squares in the primary colour.</p>
    </section>
</template>
