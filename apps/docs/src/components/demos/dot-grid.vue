<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XDotGrid } from '@/components/x/dot-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XDotGrid fade="center" />
        <h2 class="text-3xl font-semibold">Run every shop from one place</h2>
        <p class="max-w-md text-muted-foreground">Stock, orders and payments side by side, whether you sell from one shop or ten.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
