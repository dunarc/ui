<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XErrorTip } from '@/components/x/field';
import { motionSpring } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XSlideConfirmLabels } from './types';

const props = withDefaults(
    defineProps<{
        /** What will happen, such as "Slide to pay". */
        label?: string;
        severity?: 'primary' | 'success' | 'danger';
        size?: 'sm' | 'md' | 'lg';
        /** Waits at the end, such as while the payment is sent. */
        loading?: boolean;
        /** Sends the handle back, and shows this under the slider. */
        error?: string;
        disabled?: boolean;
        labels?: Partial<XSlideConfirmLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        label: 'Slide to confirm',
        severity: 'primary',
        size: 'md',
        ...xConfig.components.slideConfirm,
        labels: undefined,
    },
);

const emit = defineEmits<{ confirm: [] }>();

/** The handle is at the end. Set it to false to start again. */
const confirmed = defineModel<boolean>({ default: false });

const text = computed<XSlideConfirmLabels>(() => ({
    again: 'Press again to confirm',
    loading: 'Working',
    done: 'Done',
    retry: 'Slide to try again',
    ...xConfig.components.slideConfirm?.labels,
    ...props.labels,
}));

const errorId = useId();
const track = useTemplateRef<HTMLElement>('track');
/** From 0 at the start to 1 at the end. The spring goes a little past both, and that squeezes the handle. */
const position = ref(confirmed.value ? 1 : 0);
const dragging = ref(false);
/** One press was made, and the next one confirms. */
const asked = ref(false);

let pressedAt = 0;
let grabbedAt = 0;
let dragged = false;
let askedAt = 0;
let forget: ReturnType<typeof setTimeout> | undefined;
let frame = 0;

const resting = computed(() => (asked.value ? text.value.again : props.error ? text.value.retry : props.label));
const outcome = computed(() => (props.loading ? text.value.loading : text.value.done));

const tones = {
    primary: {
        fill: 'bg-primary',
        on: 'text-primary-foreground',
        handle: 'bg-primary text-primary-foreground',
        lifted: 'bg-primary-foreground text-primary',
        label: 'text-foreground',
    },
    success: {
        fill: 'bg-success',
        on: 'text-success-foreground',
        handle: 'bg-success text-success-foreground',
        lifted: 'bg-success-foreground text-success',
        label: 'text-success-ink',
    },
    danger: {
        fill: 'bg-destructive',
        on: 'text-destructive-foreground',
        handle: 'bg-destructive text-destructive-foreground',
        lifted: 'bg-destructive-foreground text-destructive',
        label: 'text-destructive-ink',
    },
};
const tone = computed(() => tones[props.severity]);

const sizes = {
    sm: '[--x-slide-size:2.75rem] text-sm',
    md: '[--x-slide-size:3.25rem] text-[0.9375rem]',
    lg: '[--x-slide-size:3.75rem] text-base',
};

const between = (value: number) => Math.min(1, Math.max(0, value));
const place = computed(() => between(position.value));
/** The fill grows out of the handle over the first eighth of the way, so it is hidden behind it at the start. */
const grown = computed(() => between(position.value * 8));

// The handle is the track's height, less a 3px gap and the border on each side.
const handleSize = 'calc(var(--x-slide-size) - 0.5rem)';
const handleStyle = computed(() => {
    const past = Math.abs(position.value - place.value);

    return {
        insetInlineStart: `calc(3px + ${place.value} * (100% - 6px - ${handleSize}))`,
        width: handleSize,
        height: handleSize,
        transform: past > 0 ? `scaleX(${1 - Math.min(0.3, past * 3)})` : undefined,
    };
});
const fillStyle = computed(() => {
    const gap = `${3 - 3 * grown.value}px`;

    return {
        insetBlock: gap,
        insetInlineStart: gap,
        width: `calc(${6 * grown.value}px + ${handleSize} + ${place.value} * (100% - 6px - ${handleSize}))`,
    };
});

const icon = computed(() => (!confirmed.value ? 'slide' : props.loading ? 'loading' : 'check'));
/** The handle changes colour as the fill comes out from behind it. */
const faces = computed(() => [
    { class: tone.value.handle, opacity: 1 },
    { class: tone.value.lifted, opacity: grown.value },
]);

/** Lets go of the handle, and a spring takes it to the start or the end. */
function settle(target: 0 | 1): void {
    cancelAnimationFrame(frame);

    const { visualDuration, bounce } = motionSpring(track.value);
    const from = position.value - target;

    if (visualDuration === 0 || from === 0) {
        position.value = target;

        return;
    }

    const damping = 1 - Math.min(0.7, bounce * 1.75);
    const speed = (2 * Math.PI) / (visualDuration * 1.6);
    const swing = speed * Math.sqrt(1 - damping ** 2);
    const started = performance.now();

    const move = (now: number) => {
        const time = Math.max(0, now - started) / 1000;
        const left = Math.exp(-damping * speed * time);

        if (left < 0.002) {
            position.value = target;

            return;
        }

        position.value = target + from * left * (Math.cos(swing * time) + ((damping * speed) / swing) * Math.sin(swing * time));
        frame = requestAnimationFrame(move);
    };

    frame = requestAnimationFrame(move);
}

function stopAsking(): void {
    clearTimeout(forget);
    asked.value = false;
}

async function confirm(): Promise<void> {
    stopAsking();
    confirmed.value = true;
    emit('confirm');

    // The app can refuse it, by leaving v-model at false.
    await nextTick();

    if (!confirmed.value) {
        settle(0);
    }
}

/** How many pixels the handle can travel. Less than zero from right to left. */
function travel(): number {
    const box = track.value!;

    return Math.max(1, box.clientWidth - box.clientHeight) * (getComputedStyle(box).direction === 'rtl' ? -1 : 1);
}

function grab(event: PointerEvent): void {
    dragged = false;

    if (props.disabled || confirmed.value || !event.isPrimary || event.button !== 0) {
        return;
    }

    cancelAnimationFrame(frame);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    position.value = place.value;
    pressedAt = event.clientX;
    grabbedAt = event.clientX - position.value * travel();
    dragging.value = true;
}

function drag(event: PointerEvent): void {
    if (!dragging.value) {
        return;
    }

    if (Math.abs(event.clientX - pressedAt) > 3) {
        dragged = true;
        stopAsking();
    }

    position.value = between((event.clientX - grabbedAt) / travel());
}

function drop(event: PointerEvent): void {
    if (!dragging.value) {
        return;
    }

    dragging.value = false;

    // Only the very end counts, give or take the last pixel.
    if (event.type === 'pointerup' && (1 - position.value) * Math.abs(travel()) <= 1) {
        confirm();
    } else {
        settle(0);
    }
}

/** Without dragging, one press asks and the next confirms. That is for the keyboard, switches and people who can't drag. */
function press(): void {
    if (dragged || props.disabled || confirmed.value) {
        return;
    }

    if (!asked.value) {
        asked.value = true;
        askedAt = performance.now();
        forget = setTimeout(stopAsking, 5000);
    } else if (performance.now() - askedAt > 400) {
        // An accidental double click is too quick to count.
        confirm();
    }
}

watch([() => props.error, () => props.loading], ([error, loading]) => {
    if (error && !loading) {
        confirmed.value = false;
    }
});

watch(confirmed, (value) => settle(value ? 1 : 0));

onBeforeUnmount(() => {
    clearTimeout(forget);
    cancelAnimationFrame(frame);
});
</script>

<template>
    <div :class="cn('x-slide-confirm flex w-full min-w-0 flex-col gap-(--field-gap)', props.class)">
        <div
            ref="track"
            :class="
                cn(
                    'relative h-(--x-slide-size) w-full rounded-pill border border-border bg-muted font-medium select-none has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-ring',
                    sizes[size],
                    error && !confirmed && 'border-destructive',
                    disabled && 'opacity-50',
                )
            "
        >
            <span v-if="!confirmed" aria-hidden="true" :class="['absolute inset-0 flex items-center justify-center px-(--x-slide-size)', tone.label]" :style="{ opacity: between(1 - place * 1.8) }">
                <span class="truncate">{{ resting }}</span>
            </span>
            <span v-if="place > 0" aria-hidden="true" :class="['absolute rounded-pill', tone.fill]" :style="fillStyle" />
            <span v-if="confirmed" aria-hidden="true" :class="['absolute inset-0 flex items-center justify-center px-(--x-slide-size)', tone.on]" :style="{ opacity: between(place * 2 - 1) }">
                <span class="truncate">{{ outcome }}</span>
            </span>
            <button
                type="button"
                :aria-label="confirmed ? outcome : resting"
                :aria-describedby="error && !confirmed ? errorId : undefined"
                :aria-disabled="confirmed || undefined"
                :disabled="disabled"
                :class="[
                    'absolute top-[3px] touch-none rounded-pill outline-none disabled:cursor-not-allowed',
                    position > 1 ? 'origin-right rtl:origin-left' : 'origin-left rtl:origin-right',
                    confirmed ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab',
                ]"
                :style="handleStyle"
                @pointerdown="grab"
                @pointermove="drag"
                @pointerup="drop"
                @pointercancel="drop"
                @click="press"
                @blur="stopAsking"
                @keydown.esc="stopAsking"
            >
                <span v-for="(face, index) in faces" :key="index" aria-hidden="true" :class="['absolute inset-0 flex items-center justify-center rounded-pill', face.class]" :style="{ opacity: face.opacity }">
                    <XIcon :name="icon" :class="['size-5', icon === 'slide' && 'rtl:-scale-x-100', icon === 'loading' && 'animate-spin motion-reduce:animate-none']" />
                </span>
            </button>
            <span role="status" class="sr-only">{{ confirmed ? outcome : asked ? text.again : '' }}</span>
        </div>
        <XErrorTip v-if="error && !confirmed" :id="errorId">{{ error }}</XErrorTip>
    </div>
</template>
