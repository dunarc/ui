<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The head of the beam. Defaults to the brand colour. */
        color?: string;
        /** Where the tail fades to. */
        tail?: string;
        /** Length of the beam, in pixels. */
        size?: number;
        /** Seconds for one lap. */
        duration?: number;
        /** Seconds to wait before it starts. A negative number starts it part of the way round. */
        delay?: number;
        /** In pixels. */
        width?: number;
        /** Goes the other way round. */
        reverse?: boolean;
        /** Corner radius of the box, so the beam follows its corners. */
        radius?: string;
        as?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 80, duration: 6, delay: 0, width: 1, radius: 'var(--radius-card)', as: 'div' },
);

const style = computed(() => ({
    '--x-beam-color': props.color ?? 'var(--primary-ink)',
    '--x-beam-tail': props.tail ?? 'transparent',
    '--x-beam-size': `${props.size}px`,
    '--x-beam-duration': `${props.duration}s`,
    '--x-beam-delay': `${props.delay}s`,
    '--x-beam-width': `${props.width}px`,
    '--x-beam-radius': props.radius,
}));
</script>

<template>
    <component :is="as" :class="cn('x-border-beam relative rounded-card', props.class)">
        <slot />
        <span aria-hidden="true" class="x-border-beam-track pointer-events-none absolute inset-0 rounded-[inherit]" :style="style">
            <span :class="cn('x-border-beam-light', reverse && 'x-border-beam-light--reverse')" />
        </span>
    </component>
</template>

<style>
/* Only the border shows: the inside of the track is masked away. */
.x-border-beam-track {
    border: var(--x-beam-width) solid transparent;
    mask:
        linear-gradient(transparent, transparent) padding-box,
        linear-gradient(#000, #000) border-box;
    mask-composite: intersect;
}

.x-border-beam-light {
    position: absolute;
    width: var(--x-beam-size);
    aspect-ratio: 1;
    background: linear-gradient(to left, var(--x-beam-color), var(--x-beam-tail), transparent);
    offset-path: inset(0 round var(--x-beam-radius));
    offset-anchor: 90% 50%;
    animation: x-border-beam calc(var(--x-beam-duration) * var(--x-motion-scale, 1)) linear var(--x-beam-delay) infinite;
}

.x-border-beam-light--reverse {
    animation-direction: reverse;
}

@keyframes x-border-beam {
    from {
        offset-distance: 0%;
    }
    to {
        offset-distance: 100%;
    }
}

[data-motion='none'] .x-border-beam-light {
    display: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-border-beam-light {
        display: none;
    }
}
</style>
