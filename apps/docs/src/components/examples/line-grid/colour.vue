<script setup lang="ts">
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid class="text-primary" :opacity="0.25" fade="bottom" />
        <h2 class="text-3xl font-semibold">Built on a grid</h2>
        <p class="max-w-md text-muted-foreground">The lines take the primary colour and fade towards the top.</p>
    </section>
</template>
