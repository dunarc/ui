<script setup lang="ts">
import { XHoverGrid } from '@/components/x/hover-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHoverGrid :size="24" fade="center" />
        <h2 class="text-3xl font-semibold">A finer grid</h2>
        <p class="max-w-md text-muted-foreground">Smaller squares follow the pointer more closely.</p>
    </section>
</template>
