<script setup lang="ts">
import { XStripes } from '@/components/x/stripes';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XStripes direction="right" :gap="14" fade="center" />
        <h2 class="text-3xl font-semibold">Leaning the other way</h2>
        <p class="max-w-md text-muted-foreground">Wider gaps keep the stripes in the background.</p>
    </section>
</template>
