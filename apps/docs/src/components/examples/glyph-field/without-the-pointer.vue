<script setup lang="ts">
import { XGlyphField } from '@/components/x/glyph-field';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XGlyphField :interactive="false" fade="edges" />
        <h2 class="text-3xl font-semibold">Just the glow</h2>
        <p class="max-w-md text-muted-foreground">The pointer leaves no trail and clicks send no rings.</p>
    </section>
</template>
