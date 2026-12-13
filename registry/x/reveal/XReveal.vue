<script setup lang="ts">
import { motion } from 'motion-v';
import type { HTMLAttributes } from 'vue';
import { motionOf, motionSpring, motionTime } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** How it comes in. */
        effect?: 'fade' | 'blur' | 'up' | 'down' | 'left' | 'right' | 'scale';
        /** Seconds to wait, such as 0.1 more for each card in a row. */
        delay?: number;
        /** Plays again each time it comes back into view. */
        repeat?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { effect: 'up', delay: 0 },
);

// Read once from the page, because the starting point is set as it first appears. With motion off it is simply there.
const browser = typeof window !== 'undefined';
const still = browser && motionOf() === 'none';
const away = (browser && Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--x-motion-distance')) * 3) || 18;
const fade = browser ? (motionTime(null, 'duration-slow') / 1000) * 1.2 : 0.5;

const moves = { up: { y: away }, down: { y: -away }, left: { x: away }, right: { x: -away }, scale: { scale: 0.92 }, blur: { filter: 'blur(8px)', y: away / 2 }, fade: {} };
const hidden = { opacity: 0, ...moves[props.effect] };
const shown = { opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' };
const easing = { duration: fade, delay: props.delay, ease: 'easeOut' } as const;
const transition = { ...motionSpring(null, 1.4), delay: props.delay, opacity: easing, filter: easing };
</script>

<template>
    <motion.div
        :class="cn('x-reveal', props.class)"
        :initial="still ? false : hidden"
        :while-in-view="shown"
        :in-view-options="{ once: !repeat, margin: '0px 0px -10% 0px' }"
        :transition="transition"
    >
        <slot />
    </motion.div>
</template>
