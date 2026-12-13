<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The colour of the light. By default the text colour inside, so it shows on any surface, light or dark. */
        color?: string;
        /** How strong it is, from 0 to 1. */
        opacity?: number;
        /** Its direction, in degrees. */
        angle?: number;
        /** How wide the band of light is. Larger is wider and softer. */
        size?: number;
        /** Milliseconds for one sweep. Follows the motion setting's speed. */
        duration?: number;
        /** Sweeps once as the pointer comes in, and goes back at once when it leaves, instead of sliding back. */
        playOnce?: boolean;
        as?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { color: 'currentColor', opacity: 0.3, angle: -45, size: 250, duration: 650, as: 'div' },
);

const style = computed(() => ({
    '--x-glare-color': `color-mix(in srgb, ${props.color} ${props.opacity * 100}%, transparent)`,
    '--x-glare-angle': `${props.angle}deg`,
    '--x-glare-size': `${props.size}%`,
    '--x-glare-duration': `${props.duration}ms`,
}));
</script>

<template>
    <component :is="as" :class="cn('x-glare relative isolate overflow-hidden rounded-card', playOnce && 'x-glare--once', props.class)" :style="style">
        <slot />
    </component>
</template>

<style>
/* A band of light that waits off one corner, sweeps across on hover and slides back when the pointer leaves. */
.x-glare::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    border-radius: inherit;
    background: linear-gradient(var(--x-glare-angle), transparent 60%, var(--x-glare-color) 70%, transparent 80%, transparent 100%) -100% -100% / var(--x-glare-size) var(--x-glare-size) no-repeat;
    transition: background-position calc(var(--x-glare-duration) * var(--x-motion-scale, 1)) ease-in-out;
}

.x-glare:hover::after,
.x-glare:focus-visible::after {
    background-position: 100% 100%;
}

/* Only the sweep in is animated, so the light is back in its corner at once. */
.x-glare--once::after {
    transition: none;
}

.x-glare--once:hover::after,
.x-glare--once:focus-visible::after {
    transition: background-position calc(var(--x-glare-duration) * var(--x-motion-scale, 1)) ease-in-out;
}

[data-motion='none'] .x-glare::after {
    display: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-glare::after {
        display: none;
    }
}
</style>
