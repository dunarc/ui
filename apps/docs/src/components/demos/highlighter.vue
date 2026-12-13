<script setup lang="ts">
import { XHighlighter } from '@/components/x/highlighter';
</script>

<template>
    <p class="max-w-md text-center text-lg leading-relaxed">
        The <XHighlighter action="underline">Highlighter</XHighlighter> makes <XHighlighter :delay="600">important words</XHighlighter> stand out, the way you would mark a page by hand.
    </p>
</template>
