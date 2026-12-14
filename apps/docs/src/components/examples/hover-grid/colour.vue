<script setup lang="ts">
import { XHoverGrid } from '@/components/x/hover-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHoverGrid class="text-primary" :square-opacity="0.35" fade="center" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">The lines and squares take the primary colour.</p>
    </section>
</template>
