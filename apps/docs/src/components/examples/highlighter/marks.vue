<script setup lang="ts">
import { XHighlighter, type XHighlighterAction } from '@/components/x/highlighter';

const actions: XHighlighterAction[] = ['highlight', 'underline', 'box', 'circle', 'bracket', 'strike-through', 'crossed-off'];
</script>

<template>
    <ul class="grid grid-cols-2 gap-x-12 gap-y-6 sm:grid-cols-4">
        <li v-for="action in actions" :key="action" class="text-center">
            <XHighlighter :action="action">{{ action }}</XHighlighter>
        </li>
    </ul>
</template>
