<script setup lang="ts">
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid dashed fade="bottom" />
        <h2 class="text-3xl font-semibold">Still being built</h2>
        <p class="max-w-md text-muted-foreground">The squares light up inside dashed lines.</p>
    </section>
</template>
