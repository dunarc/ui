<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XLineGrid } from '@/components/x/line-grid';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XLineGrid fade="center" :squares="[[4, 2], [6, 1], [9, 3], [12, 2]]" />
        <h2 class="text-3xl font-semibold">Plan the week in minutes</h2>
        <p class="max-w-md text-muted-foreground">Rotas, shifts and time off for the whole team on one board.</p>
        <div class="mt-2 flex flex-wrap justify-center gap-2">
            <XButton>Start for free</XButton>
            <XButton severity="secondary">See pricing</XButton>
        </div>
    </section>
</template>
