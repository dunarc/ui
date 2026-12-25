<script setup lang="ts">
import { useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, colorOf, fadeClasses, scrimClass, seeded, useBackgroundCanvas, useBackgroundLoop, type XBackgroundFade } from '@/components/x/lib/background';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The width and height of each square, in pixels. */
        size?: number;
        /** Space between the squares, in pixels. */
        gap?: number;
        /** The share of squares that change each second, from 0 to 1. */
        chance?: number;
        /** The brightest a square gets, from 0 to 1. */
        opacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 4, gap: 6, chance: 0.3, opacity: 0.3, fade: 'none', scrim: false, ...xConfig.components.flickerGrid },
);

const root = useTemplateRef<HTMLElement>('root');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
let columns = 0;
let rows = 0;
let levels = new Float32Array(0);

const size = useBackgroundCanvas(root, canvas, (width, height) => {
    const step = props.size + props.gap;
    const random = seeded(3);

    columns = Math.ceil(width / step);
    rows = Math.ceil(height / step);
    levels = Float32Array.from({ length: columns * rows }, () => random() * props.opacity);
    redraw();
});

const { redraw } = useBackgroundLoop(root, (seconds) => {
    const context = canvas.value?.getContext('2d');

    if (!context) {
        return;
    }

    const step = props.size + props.gap;
    const change = props.chance * seconds;

    for (let index = 0; index < levels.length; index++) {
        if (Math.random() < change) {
            levels[index] = Math.random() * props.opacity;
        }
    }

    context.clearRect(0, 0, size.width, size.height);
    context.fillStyle = colorOf(canvas.value);

    for (let column = 0; column < columns; column++) {
        for (let row = 0; row < rows; row++) {
            context.globalAlpha = levels[column * rows + row]!;
            context.fillRect(column * step, row * step, props.size, props.size);
        }
    }

    context.globalAlpha = 1;
});
</script>

<template>
    <div ref="root" aria-hidden="true" :class="cn('x-flicker-grid', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)">
        <canvas ref="canvas" class="absolute inset-0 size-full" />
    </div>
</template>
