<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** `glint` runs light through the text without a pause, for work in progress. `shiny` sends a narrow band of light across muted text now and then. `gradient` moves colours through the letters. */
        variant?: 'glint' | 'shiny' | 'gradient';
        /** Turn it off when the work is done, and the text stays as plain text. */
        active?: boolean;
        /** Faster with a bigger number: 2 is twice as fast. */
        speed?: number;
        /** For `shiny`: how wide the band of light is, in pixels. */
        shineWidth?: number;
        /** For `gradient`: the first colour. */
        colorFrom?: string;
        /** For `gradient`: the colour in between. */
        colorTo?: string;
        as?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'glint', active: true, speed: 1, shineWidth: 100, as: 'span' },
);

const style = computed(() => ({
    '--x-shimmer-speed': props.speed,
    '--x-shimmer-width': props.variant === 'shiny' ? `${props.shineWidth}px` : undefined,
    '--x-shimmer-from': props.colorFrom,
    '--x-shimmer-to': props.colorTo,
}));
</script>

<template>
    <component :is="as" :class="cn('x-shimmer-text', active && `x-shimmer-text--${variant}`, props.class)" :style="active ? style : undefined"><slot /></component>
</template>

<style>
/*
 * The text keeps its colour, and only its fill is see-through, so the light can be the text colour itself.
 * That way it shows in light and dark mode and on a brand-coloured button alike.
 * Set --x-shimmer-base and --x-shimmer-glint to choose the colours yourself.
 */
.x-shimmer-text--glint {
    background: linear-gradient(
            100deg,
            var(--x-shimmer-base, color-mix(in oklab, currentColor 40%, transparent)) 35%,
            var(--x-shimmer-glint, currentColor) 50%,
            var(--x-shimmer-base, color-mix(in oklab, currentColor 40%, transparent)) 65%
        )
        0 0 / 250% 100%;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: x-shimmer-glint calc(2s / var(--x-shimmer-speed, 1) * var(--x-motion-scale, 1)) linear infinite;
}

@keyframes x-shimmer-glint {
    from {
        background-position: 100% 0;
    }
    to {
        background-position: 0 0;
    }
}

/* Muted letters, with a band of full colour that crosses them and then waits. */
.x-shimmer-text--shiny {
    background: linear-gradient(90deg, transparent, var(--x-shimmer-glint, currentColor) 50%, transparent) no-repeat;
    background-size: var(--x-shimmer-width) 100%;
    background-position: calc(-1 * var(--x-shimmer-width)) 0;
    background-clip: text;
    -webkit-text-fill-color: var(--x-shimmer-base, color-mix(in oklab, currentColor 45%, transparent));
    animation: x-shimmer-shiny calc(6s / var(--x-shimmer-speed, 1) * var(--x-motion-scale, 1)) cubic-bezier(0.6, 0.6, 0, 1) infinite;
}

/* It crosses in the first 40%, then waits off the far end until the next round. */
@keyframes x-shimmer-shiny {
    from {
        background-position: calc(-1 * var(--x-shimmer-width)) 0;
    }
    40%,
    to {
        background-position: calc(100% + var(--x-shimmer-width)) 0;
    }
}

/* The colours go from, to and back to from, so the loop has no seam. */
.x-shimmer-text--gradient {
    background: linear-gradient(90deg, var(--x-shimmer-from, var(--chart-2)), var(--x-shimmer-to, var(--chart-7)), var(--x-shimmer-from, var(--chart-2))) 0 0 / 300% 100%;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: x-shimmer-gradient calc(8s / var(--x-shimmer-speed, 1) * var(--x-motion-scale, 1)) linear infinite;
}

@keyframes x-shimmer-gradient {
    to {
        background-position: 300% 0;
    }
}

/* With motion off, glint and shiny are plain text, and the gradient stays still. */
[data-motion='none'] :is(.x-shimmer-text--glint, .x-shimmer-text--shiny) {
    animation: none;
    background: none;
    -webkit-text-fill-color: currentColor;
}

[data-motion='none'] .x-shimmer-text--gradient {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-shimmer-text--glint,
    .x-shimmer-text--shiny {
        animation: none;
        background: none;
        -webkit-text-fill-color: currentColor;
    }

    .x-shimmer-text--gradient {
        animation: none;
    }
}
</style>
