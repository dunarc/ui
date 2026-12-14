<script setup lang="ts">
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid fade="top" :opacity="0.5" />
        <h2 class="text-3xl font-semibold">Ready when you are</h2>
        <p class="max-w-md text-muted-foreground">The words sit on a clean background below the dots.</p>
    </section>
</template>
