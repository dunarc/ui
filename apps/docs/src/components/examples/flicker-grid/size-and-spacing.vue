<script setup lang="ts">
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid :size="3" :gap="4" fade="edges" />
        <h2 class="text-3xl font-semibold">A finer screen</h2>
        <p class="max-w-md text-muted-foreground">Smaller squares packed closer together.</p>
    </section>
</template>
