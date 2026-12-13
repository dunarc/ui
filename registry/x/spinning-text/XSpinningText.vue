<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** The words around the ring. End with a separator, such as " • ", so the end and the start do not touch. */
        text: string;
        /** Seconds for one full turn. */
        duration?: number;
        /** Turns the other way, anticlockwise. */
        reverse?: boolean;
        /** The size of the ring, in character widths of its font, so it grows with the text size. */
        radius?: number;
        /** Stops turning while the pointer is over it. */
        pauseOnHover?: boolean;
        as?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { duration: 10, radius: 5, as: 'span' },
);

defineSlots<{ /** Something in the middle that stays still, such as an icon or a button. */ default?: () => unknown }>();

/** Whole characters, so an emoji is not split in two, with a space at the end as Magic UI does. */
const letters = computed(() => [...props.text, ' ']);

/** Each letter turns to its place on the ring, then moves out from the middle. */
const letterTransform = (index: number) => `translate(-50%, -50%) rotate(${(360 / letters.value.length) * index}deg) translateY(calc(var(--x-spin-radius) * -1ch))`;

const style = computed(() => ({ '--x-spin-radius': props.radius, '--x-spin-duration': `${props.duration}s` }));
</script>

<template>
    <component :is="as" :class="cn('x-spinning-text relative inline-grid place-items-center', pauseOnHover && 'x-spinning-text--pause', props.class)" :style="style">
        <span class="sr-only">{{ text }}</span>
        <span aria-hidden="true" :class="cn('x-spinning-text-ring absolute inset-0', reverse && 'x-spinning-text-ring--reverse')">
            <span v-for="(letter, index) in letters" :key="index" class="absolute top-1/2 left-1/2 leading-none whitespace-pre" :style="{ transform: letterTransform(index) }">{{ letter }}</span>
        </span>
        <span v-if="$slots.default" class="relative"><slot /></span>
    </component>
</template>

<style>
/* As wide as the ring, plus the height of a letter, so it takes its own room on the page. */
.x-spinning-text {
    width: calc(var(--x-spin-radius) * 2ch + 1.5em);
    height: calc(var(--x-spin-radius) * 2ch + 1.5em);
}

.x-spinning-text-ring {
    animation: x-spinning-text calc(var(--x-spin-duration) * var(--x-motion-scale, 1)) linear infinite;
}

.x-spinning-text-ring--reverse {
    animation-direction: reverse;
}

.x-spinning-text--pause:hover .x-spinning-text-ring {
    animation-play-state: paused;
}

@keyframes x-spinning-text {
    to {
        rotate: 360deg;
    }
}

/* With motion off, the words stay where they are, still readable around the ring. */
[data-motion='none'] .x-spinning-text-ring {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-spinning-text-ring {
        animation: none;
    }
}
</style>
