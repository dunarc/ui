<script setup lang="ts">
import { XHoverGrid } from '@/components/x/hover-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHoverGrid :trail="1500" fade="edges" />
        <h2 class="text-3xl font-semibold">A longer trail</h2>
        <p class="max-w-md text-muted-foreground">Squares take a second and a half to fade.</p>
    </section>
</template>
