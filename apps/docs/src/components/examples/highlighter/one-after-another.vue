<script setup lang="ts">
import { XHighlighter } from '@/components/x/highlighter';
</script>

<template>
    <p class="max-w-md text-lg leading-relaxed">
        Invoices are <XHighlighter action="underline">sent the same day</XHighlighter>, paid <XHighlighter action="circle" :delay="700">twice as fast</XHighlighter>, and <XHighlighter :delay="1400">matched to your bank</XHighlighter> without any typing.
    </p>
</template>
