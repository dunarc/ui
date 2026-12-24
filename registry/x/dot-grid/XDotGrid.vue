<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, fadeClasses, scrimClass, seeded, useBackgroundSize, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** Space between the dots, in pixels. */
        gap?: number;
        /** Radius of each dot, in pixels. */
        size?: number;
        /** How strong the dots are, from 0 to 1. */
        opacity?: number;
        /** Some dots near the middle glow and slowly breathe. */
        glow?: boolean;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { gap: 16, size: 1, opacity: 0.35, glow: false, fade: 'none', scrim: false, ...xConfig.components.dotGrid },
);

const id = useId();
const root = useTemplateRef<HTMLElement>('root');
const box = useBackgroundSize(root);

/** About one dot in twelve glows, more of them towards the middle. */
const glowing = computed(() => {
    if (!props.glow || !box.width) {
        return [];
    }

    const random = seeded(7);
    const columns = Math.floor(box.width / props.gap);
    const rows = Math.floor(box.height / props.gap);
    const count = Math.min(400, Math.round((columns * rows) / 12));

    return Array.from({ length: count }, () => {
        const column = Math.floor(columns / 2 + (random() + random() - 1) * columns * 0.5);
        const row = Math.floor(rows / 2 + (random() + random() - 1) * rows * 0.5);

        return { x: (column + 0.5) * props.gap, y: (row + 0.5) * props.gap, delay: random() * 3 };
    });
});
</script>

<template>
    <div ref="root" aria-hidden="true" :class="cn('x-dot-grid', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <svg class="absolute inset-0 size-full">
            <defs>
                <pattern :id="id" :width="gap" :height="gap" patternUnits="userSpaceOnUse">
                    <circle :cx="gap / 2" :cy="gap / 2" :r="size" fill="currentColor" :opacity="opacity" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" :fill="`url(#${id})`" />
            <g v-if="glowing.length" fill="currentColor">
                <circle
                    v-for="(dot, index) in glowing"
                    :key="index"
                    class="x-dot-grid-glow"
                    :cx="dot.x"
                    :cy="dot.y"
                    :r="size * 1.6"
                    :style="{ animationDelay: `-${dot.delay}s` }"
                />
            </g>
        </svg>
    </div>
</template>

<style>
.x-dot-grid-glow {
    opacity: 0.5;
    filter: drop-shadow(0 0 3px currentColor);
    animation: x-dot-grid-breathe 3s ease-in-out infinite;
}

@keyframes x-dot-grid-breathe {
    0%,
    100% {
        opacity: 0.15;
    }

    50% {
        opacity: 0.9;
    }
}

[data-motion='none'] .x-dot-grid-glow {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-dot-grid-glow {
        animation: none;
    }
}
</style>
