<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import { caretPoint, useWatchedField } from './field';
import { eyeShapes } from './shapes';
import type { XEyeMood, XEyeShape } from './types';

const props = withDefaults(
    defineProps<{
        /** The body. `none` leaves only the eyes, for your own logo or button. */
        shape?: XEyeShape;
        /** Your own body, as an SVG path in a box of 100 by 100. */
        path?: string;
        /** The color of the body. The theme's main color by default. */
        color?: string;
        /** The color of the eyes. */
        eyeColor?: string;
        /** Sets the mood yourself, such as `happy` after a sign-in. Without it, the eyes look after themselves. */
        mood?: XEyeMood;
        /** The eyes go after the pointer. */
        follow?: boolean;
        /** Reads along in text fields, and shuts its eyes for a password. */
        fields?: boolean;
        /** Describes it for screen readers. It is hidden from them without one. */
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    {
        shape: 'square',
        path: undefined,
        color: undefined,
        eyeColor: undefined,
        mood: undefined,
        follow: true,
        fields: true,
        label: undefined,
        ...xConfig.components.eyeTracker,
    },
);

const root = useTemplateRef<HTMLElement>('root');
/** How far the eyes have moved, in a box of 100 by 100. */
const look = ref({ x: 0, y: 0 });

const { field, secret, shown } = useWatchedField(() => props.fields, readAlong);

const feels = computed<XEyeMood>(() => {
    if (props.mood) {
        return props.mood;
    }

    if (secret.value) {
        return shown.value ? 'peek' : 'shut';
    }

    return 'open';
});
const body = computed(() => props.path ?? (props.shape === 'none' ? undefined : eyeShapes[props.shape]));
const eyes = [36, 64];

let frame = 0;
let blinking: ReturnType<typeof setTimeout> | undefined;

function lookAt(x: number, y: number): void {
    const box = root.value?.getBoundingClientRect();

    if (!box) {
        return;
    }

    const across = x - box.left - box.width / 2;
    const down = y - box.top - box.height / 2;
    const far = Math.hypot(across, down) || 1;
    const reach = Math.min(1, far / 140);

    look.value = { x: (across / far) * reach * 15, y: (down / far) * reach * 13 };
}

function readAlong(): void {
    if (field.value && !secret.value) {
        const { x, y } = caretPoint(field.value);

        lookAt(x, y);
    }
}

function followPointer(event: PointerEvent): void {
    if (!props.follow || field.value || motionOf(root.value) === 'none') {
        return;
    }

    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => lookAt(event.clientX, event.clientY));
}

/** Every few seconds, never quite the same, so a group doesn't blink as one. */
function blinkLater(): void {
    blinking = setTimeout(
        () => {
            if (root.value?.isConnected && motionOf(root.value) !== 'none') {
                root.value.querySelectorAll('[data-lid]').forEach((lid) => lid.animate?.([{ scale: '1 1' }, { scale: '1 0.08' }, { scale: '1 1' }], 180));
            }

            blinkLater();
        },
        2500 + Math.random() * 4000,
    );
}

watch(feels, (mood) => {
    const element = root.value;

    if (!element?.animate || motionOf(element) === 'none') {
        return;
    }

    if (mood === 'happy') {
        element.animate([0, -16, 0, -5, 0].map((y) => ({ transform: `translateY(${y}%)` })), { duration: 600, easing: 'ease-out' });
    } else if (mood === 'sad') {
        element.animate([0, -7, 7, -5, 5, 0].map((x) => ({ transform: `translateX(${x}%)` })), { duration: 450, easing: 'ease-out' });
    }
});

onMounted(() => {
    window.addEventListener('pointermove', followPointer, { passive: true });
    window.addEventListener('pointerdown', followPointer, { passive: true });
    blinkLater();
});

onBeforeUnmount(() => {
    window.removeEventListener('pointermove', followPointer);
    window.removeEventListener('pointerdown', followPointer);
    cancelAnimationFrame(frame);
    clearTimeout(blinking);
});
</script>

<template>
    <span
        ref="root"
        :role="label ? 'img' : undefined"
        :aria-label="label"
        :aria-hidden="label ? undefined : true"
        :data-mood="feels"
        :class="cn('x-eye-tracker inline-block w-24 shrink-0 transition-[translate] duration-(--x-motion-spring-duration) ease-spring', body ? 'text-primary-foreground' : 'text-current', feels === 'shut' && body && 'translate-y-[14%]', props.class)"
    >
        <svg :viewBox="body ? '0 0 100 100' : '12 24 76 48'" class="block h-auto w-full overflow-visible" aria-hidden="true">
            <path v-if="body" :d="body" :class="!color && 'fill-primary'" :fill="color" />
            <g class="transition-transform duration-(--x-motion-duration-fast) ease-out" :style="{ color: eyeColor, transform: feels === 'open' ? `translate(${look.x}px, ${look.y}px)` : undefined }">
                <template v-for="(x, eye) in eyes" :key="x">
                    <ellipse v-if="feels === 'open' || (feels === 'peek' && eye === 1)" data-lid :cx="x" cy="48" rx="6" ry="9.5" fill="currentColor" class="origin-center [transform-box:fill-box]" />
                    <path v-else-if="feels === 'happy'" :d="`M${x - 8} 52q8 -11 16 0`" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
                    <path v-else-if="feels === 'sad'" :d="eye === 0 ? 'M31 41l11 7l-11 7' : 'M69 41l-11 7l11 7'" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
                    <path v-else :d="`M${x - 8} 48q8 7 16 0`" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
                </template>
            </g>
        </svg>
    </span>
</template>
