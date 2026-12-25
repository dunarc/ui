<script setup lang="ts">
import { computed, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, fadeClasses, scrimClass, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The width and height of each square, in pixels. */
        size?: number;
        /** Squares to fill in, as [column, row] counted from 0 at the top left. */
        squares?: [number, number][];
        /** Dashed lines. true gives short dashes, or pass your own, such as '4 2'. */
        dashed?: boolean | string;
        /** How strong the lines are, from 0 to 1. Filled squares are half as strong. */
        opacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 40, dashed: false, opacity: 0.14, fade: 'none', scrim: false, ...xConfig.components.lineGrid, squares: () => xConfig.components.lineGrid?.squares ?? [] },
);

const id = useId();
const dashes = computed(() => (props.dashed === true ? '4 2' : props.dashed || undefined));
</script>

<template>
    <div aria-hidden="true" :class="cn('x-line-grid', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <svg class="absolute inset-0 size-full">
            <defs>
                <pattern :id="id" :width="size" :height="size" patternUnits="userSpaceOnUse" x="-0.5" y="-0.5">
                    <path :d="`M${size} 0H0V${size}`" fill="none" stroke="currentColor" :stroke-opacity="opacity" :stroke-dasharray="dashes" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" :fill="`url(#${id})`" />
            <rect
                v-for="[column, row] in squares"
                :key="`${column}-${row}`"
                :x="column * size"
                :y="row * size"
                :width="size - 1"
                :height="size - 1"
                fill="currentColor"
                :fill-opacity="opacity / 2"
            />
        </svg>
    </div>
</template>
