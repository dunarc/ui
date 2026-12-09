<script setup lang="ts">
import { computed } from 'vue';
import type { XTerminalRow } from './lines';
import type { XTerminalTone } from './types';

const props = defineProps<{ rows: XTerminalRow[]; cursor?: boolean }>();

const toneClass: Record<XTerminalTone, string> = {
    muted: 'text-muted-foreground',
    strong: 'text-foreground',
    success: 'text-success-ink',
    warning: 'text-warning-ink',
    error: 'text-destructive-ink',
    info: 'text-info-ink',
};

// An empty command, such as "$ ", is a prompt waiting for the next one, so the cursor sits on it.
const cursorInline = computed(() => {
    const last = props.rows.at(-1);

    return Boolean(last?.command && !last.parts.some((part) => part.text));
});
</script>

<template>
    <div v-for="(row, index) in rows" :key="index" class="min-h-[1lh]">
        <template v-if="row.command">
            <span class="text-success-ink select-none" aria-hidden="true">$ </span>
            <span class="sr-only">Command: </span>
        </template>
        <span v-for="(part, at) in row.parts" :key="at" :class="toneClass[part.tone ?? 'muted']">{{ part.text }}</span>
        <span v-if="cursor && cursorInline && index === rows.length - 1" class="x-terminal-cursor" aria-hidden="true" />
    </div>
    <div v-if="cursor && !cursorInline" class="min-h-[1lh]"><span class="x-terminal-cursor" aria-hidden="true" /></div>
</template>

<style>
.x-terminal-cursor {
    display: inline-block;
    width: 0.6em;
    height: 1.2em;
    vertical-align: -0.25em;
    background: var(--foreground);
    animation: x-terminal-blink 1.1s steps(1) infinite;
}

@keyframes x-terminal-blink {
    50% {
        opacity: 0;
    }
}

@media (prefers-reduced-motion: reduce) {
    .x-terminal-cursor {
        animation: none;
    }
}
</style>
