<script setup lang="ts">
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid :chance="0.1" fade="center" />
        <h2 class="text-3xl font-semibold">A slow flicker</h2>
        <p class="max-w-md text-muted-foreground">One square in ten changes each second.</p>
    </section>
</template>
