<script setup lang="ts">
import { XGlyphField } from '@/components/x/glyph-field';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XGlyphField glow="var(--primary)" :dim="0.12" fade="center" />
        <h2 class="text-3xl font-semibold">In your colours</h2>
        <p class="max-w-md text-muted-foreground">More of the field shows between the glows.</p>
    </section>
</template>
