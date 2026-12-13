<script setup lang="ts">
import { motion, useMotionValue, useSpring } from 'motion-v';
import { ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { motionOf, motionSpring } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The most it leans, in degrees. */
        max?: number;
        /** Grows a little while it leans. 1 keeps its size. */
        scale?: number;
        /** Leans away from the pointer instead. */
        reverse?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { max: 8, scale: 1.02 },
);

const element = ref();
const spring = ref(motionSpring());
const rotateX = useSpring(useMotionValue(0), spring);
const rotateY = useSpring(useMotionValue(0), spring);
const grow = useSpring(useMotionValue(1), spring);

const rootOf = (): HTMLElement | undefined => element.value?.$el ?? element.value;

function lean(event: PointerEvent): void {
    const root = rootOf();

    if (!root || event.pointerType === 'touch' || motionOf(root) === 'none') {
        return;
    }

    const box = root.getBoundingClientRect();
    // From -0.5 at one edge to 0.5 at the other.
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    const direction = props.reverse ? -1 : 1;

    rotateX.set(-y * props.max * 2 * direction);
    rotateY.set(x * props.max * 2 * direction);
    grow.set(props.scale);
}

function enter(): void {
    spring.value = motionSpring(rootOf());
}

function reset(): void {
    rotateX.set(0);
    rotateY.set(0);
    grow.set(1);
}
</script>

<template>
    <motion.div
        ref="element"
        :class="cn('x-tilt will-change-transform', props.class)"
        :style="{ rotateX, rotateY, scale: grow, transformPerspective: 800 }"
        @pointerenter="enter"
        @pointermove="lean"
        @pointerleave="reset"
    >
        <slot />
    </motion.div>
</template>
