<script setup lang="ts">
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid class="text-primary" :opacity="0.5" fade="bottom" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">Brighter squares in the primary colour.</p>
    </section>
</template>
