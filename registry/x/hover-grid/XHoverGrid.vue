<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, fadeClasses, scrimClass, useBackgroundPointer, useBackgroundSize, type XBackgroundFade } from '@/components/x/lib/background';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The width and height of each square, in pixels. */
        size?: number;
        /** Milliseconds a square takes to fade after the pointer leaves it. */
        trail?: number;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** How strong the square under the pointer is, from 0 to 1. */
        squareOpacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 40, trail: 600, opacity: 0.14, squareOpacity: 0.22, fade: 'none', scrim: false, ...xConfig.components.hoverGrid },
);

const root = useTemplateRef<HTMLElement>('root');
const box = useBackgroundSize(root);
const pointer = useBackgroundPointer(root);
const columns = computed(() => Math.ceil(box.width / props.size));
const rows = computed(() => Math.ceil(box.height / props.size));
/** The square under the pointer, or -1. Nothing lights up with the motion setting at none. */
const current = computed(() => {
    if (!pointer.inside || pointer.x < 0 || pointer.y < 0 || pointer.x > box.width || pointer.y > box.height || motionOf(root.value) === 'none') {
        return -1;
    }

    return Math.floor(pointer.y / props.size) * columns.value + Math.floor(pointer.x / props.size);
});
</script>

<template>
    <div ref="root" aria-hidden="true" :class="cn('x-hover-grid', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)" :style="{ '--x-hover-trail': `${trail}ms` }">
        <svg class="absolute inset-0 size-full">
            <g fill="currentColor" stroke="currentColor" :stroke-opacity="opacity">
                <template v-for="row in rows" :key="row">
                    <rect
                        v-for="column in columns"
                        :key="column"
                        :class="cn('x-hover-grid-square', current === (row - 1) * columns + column - 1 && 'x-hover-grid-lit')"
                        :x="(column - 1) * size + 0.5"
                        :y="(row - 1) * size + 0.5"
                        :width="size - 1"
                        :height="size - 1"
                        :style="{ '--x-hover-opacity': squareOpacity }"
                    />
                </template>
            </g>
        </svg>
    </div>
</template>

<style>
.x-hover-grid-square {
    fill-opacity: 0;
    transition: fill-opacity var(--x-hover-trail) ease-out;
}

.x-hover-grid-lit {
    fill-opacity: var(--x-hover-opacity);
    transition: none;
}
</style>
