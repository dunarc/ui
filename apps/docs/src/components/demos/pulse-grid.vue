<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XPulseGrid } from '@/components/x/pulse-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XPulseGrid fade="center" />
        <h2 class="text-3xl font-semibold">Your numbers, live</h2>
        <p class="max-w-md text-muted-foreground">Sales, stock and visitors update the moment they change.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
