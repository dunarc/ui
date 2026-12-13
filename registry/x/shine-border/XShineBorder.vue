<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** One colour, or several that follow each other round the border. Defaults to the brand colour. */
        color?: string | string[];
        /** Seconds for one turn. */
        duration?: number;
        /** In pixels. */
        width?: number;
        as?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { duration: 8, width: 1, as: 'div' },
);

const style = computed(() => {
    const colors = [props.color ?? 'var(--primary-ink)'].flat();

    return {
        '--x-shine-width': `${props.width}px`,
        '--x-shine-duration': `${props.duration}s`,
        '--x-shine-colors': colors.length > 1 ? colors.join(', ') : `${colors[0]}, ${colors[0]}`,
    };
});
</script>

<template>
    <component :is="as" :class="cn('x-shine-border relative rounded-card', props.class)">
        <slot />
        <span aria-hidden="true" class="x-shine-border-light pointer-events-none absolute inset-0 rounded-[inherit]" :style="style" />
    </component>
</template>

<style>
@property --x-shine-angle {
    syntax: '<angle>';
    inherits: false;
    initial-value: 0deg;
}

/* A turning gradient, masked so only the border shows. */
.x-shine-border-light {
    padding: var(--x-shine-width);
    background: conic-gradient(from var(--x-shine-angle), transparent 0deg, var(--x-shine-colors), transparent 120deg, transparent 360deg);
    mask:
        linear-gradient(#000 0 0) content-box exclude,
        linear-gradient(#000 0 0);
    animation: x-shine-border calc(var(--x-shine-duration) * var(--x-motion-scale, 1)) linear infinite;
}

@keyframes x-shine-border {
    to {
        --x-shine-angle: 360deg;
    }
}

[data-motion='none'] .x-shine-border-light {
    display: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-shine-border-light {
        display: none;
    }
}
</style>
