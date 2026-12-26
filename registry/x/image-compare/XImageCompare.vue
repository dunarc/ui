<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { motionOf, motionTime } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XImageCompareLabels } from './types';

const props = withDefaults(
    defineProps<{
        /** The picture on the left, or on top. */
        before?: string;
        /** The picture on the right, or below. */
        after?: string;
        beforeAlt?: string;
        afterAlt?: string;
        /** `vertical` splits it into a top and a bottom. */
        orientation?: 'horizontal' | 'vertical';
        /** The line follows the mouse, with no dragging. A finger still drags. */
        follow?: boolean;
        /** The line moves a little when it first comes into view, so people know it slides. */
        hint?: boolean;
        /** Width divided by height. */
        ratio?: number;
        /** Writes the two labels on the pictures. */
        showLabels?: boolean;
        labels?: Partial<XImageCompareLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        afterAlt: '',
        beforeAlt: '',
        orientation: 'horizontal',
        ratio: 1.5,
        showLabels: true,
        ...xConfig.components.imageCompare,
        labels: undefined,
    },
);

defineSlots<{
    /** Anything in place of the first picture. */
    before?: () => unknown;
    /** Anything in place of the second picture. */
    after?: () => unknown;
}>();

/** Where the line is, from 0 to 100. */
const position = defineModel<number>({ default: 50 });

const text = computed<XImageCompareLabels>(() => ({
    before: 'Before',
    after: 'After',
    compare: 'Compare before and after',
    ...xConfig.components.imageCompare?.labels,
    ...props.labels,
}));

const root = useTemplateRef<HTMLElement>('root');
const handle = useTemplateRef<HTMLElement>('handle');
const dragging = ref(false);
/** How far the hint has moved the line. */
const nudge = ref(0);

const vertical = computed(() => props.orientation === 'vertical');
const clamp = (value: number) => Math.min(100, Math.max(0, value));
const place = computed(() => clamp(position.value + nudge.value));
// Each side is cut at the line, so the one below never shows through at the rounded corners.
const clips = computed(() => {
    const rest = 100 - place.value;

    return vertical.value
        ? { before: `inset(0 0 ${rest}% 0)`, after: `inset(${place.value}% 0 0 0)` }
        : { before: `inset(0 ${rest}% 0 0)`, after: `inset(0 0 0 ${place.value}%)` };
});
/** A label fades out as the line comes near it. */
const fade = (room: number) => Math.min(1, Math.max(0, (room - 14) / 10));

const glide = computed(() => {
    if (dragging.value || props.follow) {
        return '';
    }

    return nudge.value === 0 ? 'duration-(--x-motion-duration)' : 'duration-(--x-motion-duration-slow)';
});

let watcher: IntersectionObserver | undefined;
let timers: ReturnType<typeof setTimeout>[] = [];

function stopHint(): void {
    watcher?.disconnect();
    timers.forEach(clearTimeout);
    timers = [];
    nudge.value = 0;
}

function moveTo(event: PointerEvent): void {
    const box = root.value!.getBoundingClientRect();
    const value = vertical.value ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;

    position.value = Math.round(clamp(value * 100) * 10) / 10;
}

function grab(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0) {
        return;
    }

    // Up and down, a finger that isn't on the handle scrolls the page.
    if (vertical.value && event.pointerType === 'touch' && !handle.value?.contains(event.target as Node)) {
        return;
    }

    stopHint();
    root.value!.setPointerCapture(event.pointerId);
    dragging.value = true;
    moveTo(event);
}

function drag(event: PointerEvent): void {
    if (dragging.value || (props.follow && event.pointerType === 'mouse')) {
        stopHint();
        moveTo(event);
    }
}

function press(event: KeyboardEvent): void {
    const step = event.shiftKey ? 10 : 2;
    const keys: Record<string, number> = {
        ArrowLeft: position.value - step,
        ArrowRight: position.value + step,
        // The line follows the arrow, so up is less when the line goes up and down.
        ArrowUp: position.value + (vertical.value ? -step : step),
        ArrowDown: position.value + (vertical.value ? step : -step),
        PageUp: position.value + 10,
        PageDown: position.value - 10,
        Home: 0,
        End: 100,
    };

    const next = keys[event.key];

    if (next !== undefined) {
        event.preventDefault();
        stopHint();
        position.value = clamp(next);
    }
}

function playHint(): void {
    const pause = motionTime(root.value, 'duration-slow');

    [7, -5, 0].forEach((distance, index) => timers.push(setTimeout(() => (nudge.value = distance), pause * index)));
}

onMounted(() => {
    if (!props.hint || motionOf(root.value) === 'none' || typeof IntersectionObserver === 'undefined') {
        return;
    }

    watcher = new IntersectionObserver(
        ([entry]) => {
            if (entry?.isIntersecting) {
                watcher?.disconnect();
                playHint();
            }
        },
        { threshold: 0.6 },
    );
    watcher.observe(root.value!);
});

onBeforeUnmount(stopHint);
</script>

<template>
    <div
        ref="root"
        :class="
            cn(
                'x-image-compare group relative isolate w-full overflow-hidden rounded-card bg-muted select-none has-[[role=slider]:focus-visible]:outline-2 has-[[role=slider]:focus-visible]:outline-offset-2 has-[[role=slider]:focus-visible]:outline-ring',
                vertical ? 'cursor-ns-resize' : 'cursor-ew-resize touch-pan-y',
                props.class,
            )
        "
        :style="{ aspectRatio: ratio }"
        @pointerdown="grab"
        @pointermove="drag"
        @pointerup="dragging = false"
        @pointercancel="dragging = false"
        @dragstart.prevent
    >
        <div :class="['absolute inset-0 transition-[clip-path] ease-motion', glide]" :style="{ clipPath: clips.after }">
            <slot name="after"><img :src="after" :alt="afterAlt" draggable="false" class="size-full object-cover" /></slot>
        </div>
        <div :class="['absolute inset-0 transition-[clip-path] ease-motion', glide]" :style="{ clipPath: clips.before }">
            <slot name="before"><img :src="before" :alt="beforeAlt" draggable="false" class="size-full object-cover" /></slot>
        </div>

        <template v-if="showLabels">
            <span class="pointer-events-none absolute top-3.5 left-3.5 rounded-pill bg-black/70 px-3 py-1 text-[0.8125rem] font-medium text-white" :style="{ opacity: fade(place) }">{{ text.before }}</span>
            <span :class="['pointer-events-none absolute right-3.5 rounded-pill bg-black/70 px-3 py-1 text-[0.8125rem] font-medium text-white', vertical ? 'bottom-3.5' : 'top-3.5']" :style="{ opacity: fade(100 - place) }">{{ text.after }}</span>
        </template>

        <div
            :class="['pointer-events-none absolute bg-white transition-[left,top] ease-motion', vertical ? 'inset-x-0 h-0.5 -translate-y-1/2' : 'inset-y-0 w-0.5 -translate-x-1/2', glide]"
            :style="vertical ? { top: `${place}%` } : { left: `${place}%` }"
        >
            <!-- Following the mouse, the handle has nothing to say, so it stays for the keyboard and for fingers. -->
            <span
                ref="handle"
                role="slider"
                tabindex="0"
                :aria-label="text.compare"
                :aria-orientation="orientation"
                :aria-valuenow="Math.round(position)"
                aria-valuemin="0"
                aria-valuemax="100"
                :class="[
                    'pointer-events-auto absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-pill bg-white text-black outline-none transition-[scale,opacity] duration-(--x-motion-spring-duration) ease-spring',
                    vertical && 'touch-none',
                    dragging && 'scale-90',
                    follow && 'pointer-fine:opacity-0 focus-visible:opacity-100',
                ]"
                @keydown="press"
            >
                <XIcon :name="vertical ? 'compareVertical' : 'compare'" class="size-5" aria-hidden="true" />
            </span>
        </div>
    </div>
</template>
