<script setup lang="ts">
import { motion, useMotionValue, useSpring } from 'motion-v';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { motionOf, motionSpring } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** How far it follows the pointer, from 0 to 1. */
        strength?: number;
        /** How near the pointer must come, in pixels from its edge. */
        range?: number;
        class?: HTMLAttributes['class'];
    }>(),
    { strength: 0.3, range: 60 },
);

const element = ref();
const spring = ref(motionSpring(undefined, 0.8));
const x = useSpring(useMotionValue(0), spring);
const y = useSpring(useMotionValue(0), spring);

const rootOf = (): HTMLElement | undefined => element.value?.$el ?? element.value;
let near = false;

function pull(event: PointerEvent): void {
    const root = rootOf();

    if (!root || event.pointerType === 'touch') {
        return;
    }

    // Measured without the pull itself, so it does not chase its own movement.
    const box = root.getBoundingClientRect();
    const left = box.left - x.get();
    const top = box.top - y.get();
    const dx = event.clientX - (left + box.width / 2);
    const dy = event.clientY - (top + box.height / 2);
    const inside = Math.abs(dx) < box.width / 2 + props.range && Math.abs(dy) < box.height / 2 + props.range;

    if (inside && !near) {
        if (motionOf(root) === 'none') {
            return;
        }

        spring.value = motionSpring(root, 0.8);
    }

    near = inside;
    x.set(inside ? dx * props.strength : 0);
    y.set(inside ? dy * props.strength : 0);
}

onMounted(() => window.addEventListener('pointermove', pull, { passive: true }));
onBeforeUnmount(() => window.removeEventListener('pointermove', pull));
</script>

<template>
    <motion.div ref="element" :class="cn('x-magnetic inline-block will-change-transform', props.class)" :style="{ x, y }">
        <slot />
    </motion.div>
</template>
