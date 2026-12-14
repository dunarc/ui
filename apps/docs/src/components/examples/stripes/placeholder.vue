<script setup lang="ts">
import { XStripes } from '@/components/x/stripes';
</script>

<template>
    <section class="relative isolate flex h-48 w-full max-w-sm flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border border-dashed border-border px-6 text-center">
        <XStripes :gap="8" :opacity="0.25" />
        <h3 class="font-medium">No picture yet</h3>
        <p class="text-sm text-muted-foreground">Drop a photo of the product here.</p>
    </section>
</template>
