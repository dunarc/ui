<script setup lang="ts">
import { XGlyphField } from '@/components/x/glyph-field';
</script>

<template>
    <section class="relative isolate flex h-80 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background px-6 text-center">
        <XGlyphField characters="01" :font-size="14" />
        <h2 class="text-3xl font-semibold">Ones and zeros</h2>
        <p class="max-w-md text-muted-foreground">Only two characters, a little larger.</p>
    </section>
</template>
