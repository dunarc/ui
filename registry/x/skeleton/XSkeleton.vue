<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        shape?: 'line' | 'block' | 'circle';
        /** No shimmer, for placeholders that are not loading. */
        still?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { shape: 'line' },
);

const shapeClass = { line: 'h-4 w-full rounded-sm', block: 'h-32 w-full rounded-lg', circle: 'size-10 rounded-full' };
</script>

<template>
    <span aria-hidden="true" :class="cn('x-skeleton relative block shrink-0 overflow-hidden bg-muted', !still && 'x-skeleton--loading', shapeClass[shape], props.class)" />
</template>

<style scoped>
.x-skeleton--loading::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--foreground) 7%, transparent), transparent);
    translate: -100%;
    animation: x-shimmer 1.6s ease-in-out infinite;
}

@keyframes x-shimmer {
    to {
        translate: 100%;
    }
}

@media (prefers-reduced-motion: reduce) {
    .x-skeleton--loading::after {
        animation: none;
    }
}
</style>
