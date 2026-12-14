<script setup lang="ts">
import { XHorizonGrid } from '@/components/x/horizon-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XHorizonGrid :angle="75" />
        <h2 class="text-3xl font-semibold">Flatter ground</h2>
        <p class="max-w-md text-muted-foreground">At 75 degrees the floor stays near the bottom.</p>
    </section>
</template>
