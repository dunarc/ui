<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XFlickerGrid } from '@/components/x/flicker-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XFlickerGrid fade="center" />
        <h2 class="text-3xl font-semibold">Always on</h2>
        <p class="max-w-md text-muted-foreground">Your shop takes orders day and night, even while you sleep.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
