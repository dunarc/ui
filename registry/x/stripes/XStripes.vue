<script setup lang="ts">
import { computed, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, fadeClasses, scrimClass, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** Space between the lines, in pixels. */
        gap?: number;
        /** left leans the lines like \, right like /. */
        direction?: 'left' | 'right';
        /** Dashed lines. true gives long dashes, or pass your own, such as '8 4'. */
        dashed?: boolean | string;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** Line thickness, in pixels. */
        width?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { gap: 10, direction: 'left', dashed: false, opacity: 0.18, width: 1, fade: 'none', scrim: false, ...xConfig.components.stripes },
);

const id = useId();
const dashes = computed(() => (props.dashed === true ? '8 4' : props.dashed || undefined));
</script>

<template>
    <div aria-hidden="true" :class="cn('x-stripes', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <svg class="absolute inset-0 size-full">
            <defs>
                <pattern :id="id" :width="gap" :height="gap" patternUnits="userSpaceOnUse" :patternTransform="`rotate(${direction === 'left' ? -45 : 45})`">
                    <line x1="0" y1="0" x2="0" :y2="gap" stroke="currentColor" :stroke-opacity="opacity" :stroke-width="width" :stroke-dasharray="dashes" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" :fill="`url(#${id})`" />
        </svg>
    </div>
</template>
