<script setup lang="ts">
import { XStarfield } from '@/components/x/starfield';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarfield :parallax="0.15" class="text-primary" />
        <h2 class="text-3xl font-semibold">Lean into it</h2>
        <p class="max-w-md text-muted-foreground">Move the pointer to see the sky shift.</p>
    </section>
</template>
