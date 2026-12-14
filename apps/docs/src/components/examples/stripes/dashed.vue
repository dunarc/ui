<script setup lang="ts">
import { XStripes } from '@/components/x/stripes';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStripes dashed :width="2" fade="edges" />
        <h2 class="text-3xl font-semibold">Under construction</h2>
        <p class="max-w-md text-muted-foreground">Thicker dashed stripes read like tape across a doorway.</p>
    </section>
</template>
