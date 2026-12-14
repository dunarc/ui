<script setup lang="ts">
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid glow fade="center" class="text-primary" />
        <h2 class="text-3xl font-semibold">Your launch, lit up</h2>
        <p class="max-w-md text-muted-foreground">About one dot in twelve glows, more of them towards the middle.</p>
    </section>
</template>
