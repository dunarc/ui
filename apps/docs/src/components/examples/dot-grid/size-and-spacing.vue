<script setup lang="ts">
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid :gap="24" :size="1.5" fade="edges" />
        <h2 class="text-3xl font-semibold">Fewer, larger dots</h2>
        <p class="max-w-md text-muted-foreground">A wider grid reads as calmer behind long text.</p>
    </section>
</template>
