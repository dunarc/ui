<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** One line, or several that take turns. */
        text: string | string[];
        /** Milliseconds per letter. */
        speed?: number;
        /** Milliseconds before it starts. */
        delay?: number;
        /** Milliseconds a finished line stays before the next one, when there are several. */
        pause?: number;
        /** Starts again after the last line. */
        loop?: boolean;
        /** A blinking bar after the text. */
        cursor?: boolean;
        /** Starts when it scrolls into view, not when the page loads. */
        inView?: boolean;
        as?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { speed: 45, delay: 0, pause: 1600, cursor: true, as: 'span' },
);

const emit = defineEmits<{ done: [] }>();

const lines = computed(() => [props.text].flat());
const line = ref(0);
const count = ref(0);
const element = ref<HTMLElement>();
const shown = computed(() => lines.value[line.value]?.slice(0, count.value) ?? '');
let timer: ReturnType<typeof setTimeout> | undefined;
let view: IntersectionObserver | undefined;

/** The slow-motion factor from the motion setting, read once per run. */
const scale = () => Number.parseFloat(getComputedStyle(element.value!).getPropertyValue('--x-motion-scale')) || 1;

function next(): void {
    const full = lines.value[line.value] ?? '';
    const factor = scale();

    if (count.value < full.length) {
        count.value += 1;
        // A little uneven, like a person typing.
        timer = setTimeout(next, props.speed * factor * (0.7 + Math.random() * 0.6));

        return;
    }

    const last = line.value === lines.value.length - 1;

    if (last && !props.loop) {
        emit('done');

        return;
    }

    timer = setTimeout(() => {
        line.value = last ? 0 : line.value + 1;
        count.value = 0;
        next();
    }, props.pause * factor);
}

function start(): void {
    clearTimeout(timer);
    line.value = 0;

    // With motion off, the words are simply there.
    if (motionOf(element.value) === 'none') {
        count.value = lines.value[0]?.length ?? 0;
        emit('done');

        return;
    }

    count.value = 0;
    timer = setTimeout(next, props.delay * scale());
}

onMounted(() => {
    if (!props.inView) {
        start();

        return;
    }

    view = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
            view?.disconnect();
            start();
        }
    });
    view.observe(element.value!);
});

watch(() => props.text, start);

onBeforeUnmount(() => {
    clearTimeout(timer);
    view?.disconnect();
});
</script>

<template>
    <component :is="as" ref="element" :class="cn('x-typing-text', props.class)">
        <!-- Screen readers get the whole text once, not each letter. -->
        <span class="sr-only">{{ lines.join(' ') }}</span>
        <span aria-hidden="true" class="whitespace-pre-wrap">{{ shown }}</span>
        <span v-if="cursor" aria-hidden="true" class="x-typing-text-cursor ms-px inline-block w-[0.08em] min-w-px translate-y-[0.1em] bg-current" />
    </component>
</template>

<style>
.x-typing-text-cursor {
    height: 1em;
    animation: x-typing-cursor calc(1s * var(--x-motion-scale, 1)) steps(1) infinite;
}

@keyframes x-typing-cursor {
    50% {
        opacity: 0;
    }
}

[data-motion='none'] .x-typing-text-cursor {
    animation: none;
}

@media (prefers-reduced-motion: reduce) {
    .x-typing-text-cursor {
        animation: none;
    }
}
</style>
