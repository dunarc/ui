<script setup lang="ts">
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid :size="32" :squares="[[2, 1], [3, 4], [8, 2], [10, 5], [14, 1]]" fade="edges" />
        <h2 class="text-3xl font-semibold">Mark what matters</h2>
        <p class="max-w-md text-muted-foreground">A few filled squares give the eye somewhere to land.</p>
    </section>
</template>
