<script setup lang="ts">
import { computed, ref, useId, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, fadeClasses, scrimClass, useBackgroundSize, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The width and height of each square, in pixels. */
        size?: number;
        /** How many squares are lit at a time. */
        count?: number;
        /** Seconds a square takes to light up and fade again. */
        duration?: number;
        /** Seconds before a square lights up again somewhere else. */
        pause?: number;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** How strong a lit square gets, from 0 to 1. */
        squareOpacity?: number;
        /** Dashed lines. true gives short dashes, or pass your own, such as '4 2'. */
        dashed?: boolean | string;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 40, count: 30, duration: 4, pause: 0.5, opacity: 0.14, squareOpacity: 0.15, dashed: false, fade: 'none', scrim: false, ...xConfig.components.pulseGrid },
);

type Square = { key: number; column: number; row: number; delay: number };

const id = useId();
const root = useTemplateRef<HTMLElement>('root');
const box = useBackgroundSize(root);
const squares = ref<Square[]>([]);
const dashes = computed(() => (props.dashed === true ? '4 2' : props.dashed || undefined));
let next = 0;

function spot(delay: number): Square {
    return {
        key: next++,
        column: Math.floor(Math.random() * Math.max(1, Math.floor(box.width / props.size))),
        row: Math.floor(Math.random() * Math.max(1, Math.floor(box.height / props.size))),
        delay,
    };
}

/** Spread the first ones over one whole pulse, so they never all light at once. */
watch(
    () => [box.width, box.height, props.count, props.size],
    () => {
        squares.value = box.width ? Array.from({ length: props.count }, () => spot(Math.random() * props.duration)) : [];
    },
);

/** A square that has faded lights up again somewhere else. */
function moveOn(index: number): void {
    squares.value[index] = spot(props.pause);
}
</script>

<template>
    <div ref="root" aria-hidden="true" :class="cn('x-pulse-grid', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <svg class="absolute inset-0 size-full">
            <defs>
                <pattern :id="id" :width="size" :height="size" patternUnits="userSpaceOnUse" x="-0.5" y="-0.5">
                    <path :d="`M${size} 0H0V${size}`" fill="none" stroke="currentColor" :stroke-opacity="opacity" :stroke-dasharray="dashes" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" :fill="`url(#${id})`" />
            <rect
                v-for="(square, index) in squares"
                :key="square.key"
                class="x-pulse-grid-square"
                :x="square.column * size"
                :y="square.row * size"
                :width="size - 1"
                :height="size - 1"
                fill="currentColor"
                :style="{ '--x-pulse-opacity': squareOpacity, animationDuration: `${duration}s`, animationDelay: `${square.delay}s` }"
                @animationend="moveOn(index)"
            />
        </svg>
    </div>
</template>

<style>
.x-pulse-grid-square {
    opacity: 0;
    animation: x-pulse-grid 4s ease-in-out both;
}

@keyframes x-pulse-grid {
    0%,
    100% {
        opacity: 0;
    }

    40%,
    60% {
        opacity: var(--x-pulse-opacity);
    }
}

/* Without motion the squares stay lit where they are. */
[data-motion='none'] .x-pulse-grid-square {
    animation: none;
    opacity: var(--x-pulse-opacity);
}

@media (prefers-reduced-motion: reduce) {
    .x-pulse-grid-square {
        animation: none;
        opacity: var(--x-pulse-opacity);
    }
}
</style>
