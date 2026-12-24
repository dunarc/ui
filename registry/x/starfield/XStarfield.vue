<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backgroundClass, fadeClasses, scrimClass, seeded, useBackgroundPointer, useBackgroundSize, type XBackgroundFade } from '@/components/x/lib/background';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** Seconds for the nearest stars to rise across the sky once. The others take two and three times as long. */
        speed?: number;
        /** How far the sky shifts away from the pointer, per pixel the pointer moves. 0 turns it off. */
        parallax?: number;
        /** How strong the stars are, from 0 to 1. */
        opacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { speed: 50, parallax: 0.05, opacity: 1, fade: 'none', scrim: false, ...xConfig.components.starfield },
);

/** The sky is a tile this big, repeated once below itself so the loop never shows a seam. */
const SKY = 2000;

/** Three layers: many small far stars, fewer near ones. The same stars on the server and in the browser. */
const layers = [
    { size: 1, count: 600, slower: 1 },
    { size: 2, count: 200, slower: 2 },
    { size: 3, count: 100, slower: 3 },
].map(({ size, count, slower }, index) => {
    const random = seeded(index + 1);
    const stars = Array.from({ length: count }, () => `${Math.round(random() * SKY * 1.4)}px ${Math.round(random() * SKY)}px`);

    return { size, slower, shadow: stars.join(', '), below: stars.map((star) => star.replace(/(\d+)px$/, (_, y: string) => `${Number(y) + SKY}px`)).join(', ') };
});

const root = useTemplateRef<HTMLElement>('root');
const box = useBackgroundSize(root);
const pointer = useBackgroundPointer(root);
/** The sky leans away from the pointer, measured from the middle. */
const shift = computed(() => {
    if (!pointer.moved || !props.parallax || motionOf(root.value) === 'none') {
        return undefined;
    }

    return { transform: `translate(${-(pointer.x - box.width / 2) * props.parallax}px, ${-(pointer.y - box.height / 2) * props.parallax}px)` };
});
</script>

<template>
    <div ref="root" aria-hidden="true" :class="cn('x-starfield', backgroundClass, fadeClasses[fade], scrim && scrimClass, props.class)" :style="{ opacity }">
        <div class="x-starfield-sky absolute -inset-16" :style="shift">
            <div
                v-for="layer in layers"
                :key="layer.size"
                class="x-starfield-layer absolute top-0 left-0 rounded-full"
                :style="{ width: `${layer.size}px`, height: `${layer.size}px`, boxShadow: `${layer.shadow}, ${layer.below}`, animationDuration: `${speed * layer.slower}s` }"
            />
        </div>
    </div>
</template>

<style>
.x-starfield-sky {
    transition: transform 1.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.x-starfield-layer {
    background: transparent;
    animation: x-starfield-rise 50s linear infinite;
}

@keyframes x-starfield-rise {
    from {
        transform: translateY(0);
    }

    to {
        transform: translateY(-2000px);
    }
}

[data-motion='none'] .x-starfield-layer {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-starfield-layer {
        animation: none;
    }

    .x-starfield-sky {
        transition: none;
    }
}
</style>
