<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import type { XLoaderSize, XLoaderVariant } from './variants';

const props = withDefaults(
    defineProps<{
        /** Defaults to `loader` in the project's config.ts. */
        variant?: XLoaderVariant;
        size?: XLoaderSize;
        /** Announced to screen readers. Leave it out when nearby text already says what is loading. */
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'md' },
);

const parts: Record<XLoaderVariant, number> = { dots: 3, ring: 1, spokes: 8, bars: 4, pulse: 1, bounce: 3 };
const sizes: Record<XLoaderSize, string> = { sm: 'text-[1rem]', md: 'text-[1.25rem]', lg: 'text-[2rem]' };

const resolved = computed<XLoaderVariant>(() => props.variant ?? xConfig.loader);
</script>

<template>
    <span
        :class="cn('x-loader', `x-loader--${resolved}`, sizes[size], props.class)"
        :role="label ? 'status' : undefined"
        :aria-hidden="label ? undefined : true"
    >
        <span v-if="label" class="sr-only">{{ label }}</span>
        <i v-for="part in parts[resolved]" :key="part" :style="{ '--i': part - 1 }" aria-hidden="true" />
    </span>
</template>

<style scoped>
.x-loader {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 0.2em;
    min-width: 1em;
    height: 1em;
    line-height: 1;
}

.x-loader i {
    display: block;
    background: currentColor;
    border-radius: 9999px;
}

.x-loader--dots i,
.x-loader--bounce i {
    width: 0.32em;
    height: 0.32em;
}

.x-loader--dots i {
    animation: x-loader-fade 1s ease-in-out calc(var(--i) * 0.2s) infinite;
}

.x-loader--bounce i {
    animation: x-loader-bounce 0.9s ease-in-out calc(var(--i) * 0.12s) infinite;
}

.x-loader--ring i {
    width: 1em;
    height: 1em;
    background: none;
    border: 0.12em solid color-mix(in oklab, currentColor 25%, transparent);
    border-top-color: currentColor;
    animation: x-loader-spin 0.8s linear infinite;
}

.x-loader--spokes i {
    position: absolute;
    top: 0;
    left: calc(50% - 0.05em);
    width: 0.1em;
    height: 0.28em;
    transform: rotate(calc(var(--i) * 45deg));
    transform-origin: 50% 0.5em;
    animation: x-loader-fade 0.8s linear calc(var(--i) * 0.1s - 0.8s) infinite;
}

.x-loader--bars {
    gap: 0.12em;
}

.x-loader--bars i {
    width: 0.14em;
    height: 0.9em;
    animation: x-loader-bar 0.9s ease-in-out calc(var(--i) * 0.12s) infinite;
}

.x-loader--pulse i {
    width: 0.9em;
    height: 0.9em;
    animation: x-loader-pulse 1.2s ease-out infinite;
}

@keyframes x-loader-fade {
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0.2;
    }
}

@keyframes x-loader-bounce {
    0%,
    100% {
        transform: translateY(0.2em);
    }
    50% {
        transform: translateY(-0.2em);
    }
}

@keyframes x-loader-spin {
    to {
        transform: rotate(360deg);
    }
}

@keyframes x-loader-bar {
    0%,
    100% {
        transform: scaleY(0.4);
    }
    50% {
        transform: scaleY(1);
    }
}

@keyframes x-loader-pulse {
    0% {
        opacity: 1;
        transform: scale(0.3);
    }
    100% {
        opacity: 0;
        transform: scale(1);
    }
}

/* Reduced motion: no movement, only a slow fade. */
@media (prefers-reduced-motion: reduce) {
    .x-loader i {
        animation: x-loader-fade 2.4s ease-in-out infinite;
    }
}
</style>
