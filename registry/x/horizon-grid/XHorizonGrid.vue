<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, fadeClasses, scrimClass, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** How far the grid is tilted back, in degrees. Higher lies flatter. */
        angle?: number;
        /** The width and height of each square, in pixels, before the tilt. */
        size?: number;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** Seconds for the grid to roll one square towards you. */
        speed?: number;
        /** Where it stays visible, besides the fade into the horizon it always has. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { angle: 65, size: 60, opacity: 0.5, speed: 1, fade: 'none', scrim: false, ...xConfig.components.horizonGrid },
);

const style = computed(() => ({
    '--x-horizon-angle': `${props.angle}deg`,
    '--x-horizon-size': `${props.size}px`,
    '--x-horizon-speed': `${props.speed}s`,
    opacity: props.opacity,
}));
</script>

<template>
    <div aria-hidden="true" :class="cn('x-horizon-grid', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <div class="x-horizon-grid-view absolute inset-0" :style="style">
            <div class="x-horizon-grid-plane absolute inset-0">
                <div class="x-horizon-grid-lines absolute" />
            </div>
        </div>
    </div>
</template>

<style>
/* The grid lies flat, tilted back from the viewer, and fades into the horizon at the top. */
.x-horizon-grid-view {
    perspective: 200px;
    mask-image: linear-gradient(to bottom, transparent 8%, black 70%);
}

.x-horizon-grid-plane {
    transform: rotateX(var(--x-horizon-angle));
}

.x-horizon-grid-lines {
    inset: -100% -200% 0;
    height: 300vh;
    background-image: linear-gradient(to right, currentColor 1px, transparent 0), linear-gradient(to bottom, currentColor 1px, transparent 0);
    background-size: var(--x-horizon-size) var(--x-horizon-size);
    opacity: 0.55;
    animation: x-horizon-grid var(--x-horizon-speed) linear infinite;
}

@keyframes x-horizon-grid {
    from {
        transform: translateY(calc(var(--x-horizon-size) * -1));
    }

    to {
        transform: translateY(0);
    }
}

[data-motion='none'] .x-horizon-grid-lines {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-horizon-grid-lines {
        animation: none;
    }
}
</style>
