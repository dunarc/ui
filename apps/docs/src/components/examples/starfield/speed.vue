<script setup lang="ts">
import { XStarfield } from '@/components/x/starfield';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStarfield :speed="20" fade="center" />
        <h2 class="text-3xl font-semibold">Faster</h2>
        <p class="max-w-md text-muted-foreground">The stars rise more than twice as fast.</p>
    </section>
</template>
