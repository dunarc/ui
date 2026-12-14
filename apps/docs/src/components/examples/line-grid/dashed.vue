<script setup lang="ts">
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid dashed fade="center" />
        <h2 class="text-3xl font-semibold">Sketch it first</h2>
        <p class="max-w-md text-muted-foreground">Dashed lines feel lighter, like a plan still being drawn.</p>
    </section>
</template>
