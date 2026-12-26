<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XStepPlayerLabels, XStepPlayerStep } from './types';

const props = withDefaults(
    defineProps<{
        /** The steps, or only how many there are. */
        steps: XStepPlayerStep[] | number;
        /** `dots` in a pill, `bars` as in stories on a phone, or a `list` of titles. */
        variant?: 'dots' | 'bars' | 'list';
        /** Milliseconds for each step. */
        duration?: number;
        /** Plays once it is on the page, unless the visitor asks for less motion. */
        autoplay?: boolean;
        /** Goes back to the first step after the last. */
        loop?: boolean;
        /** Waits while the pointer or the keyboard is on the content. */
        pauseOnHover?: boolean;
        /** The play button. */
        controls?: boolean;
        /** Back and next buttons. */
        arrows?: boolean;
        /** Lies over the content, light on dark, such as on a photo. */
        overlay?: boolean;
        /** Writes "2 of 5" beside the dots. By itself, only when there are more steps than `max`. */
        showCount?: boolean;
        /** The most dots at once. */
        max?: number;
        size?: 'sm' | 'md' | 'lg';
        labels?: Partial<XStepPlayerLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        variant: 'dots',
        duration: 5000,
        pauseOnHover: true,
        controls: true,
        showCount: undefined,
        max: 7,
        size: 'md',
        ...xConfig.components.stepPlayer,
        labels: undefined,
    },
);

const emit = defineEmits<{ end: [] }>();

defineSlots<{
    /** What the step shows. */
    default?: (props: { index: number; step?: XStepPlayerStep }) => unknown;
    /** Words beside the controls. */
    caption?: (props: { index: number; step?: XStepPlayerStep }) => unknown;
}>();

/** The step that is open, from 0. */
const index = defineModel<number>({ default: 0 });
const playing = defineModel<boolean>('playing', { default: false });

const text = computed<XStepPlayerLabels>(() => ({
    player: 'Steps',
    play: 'Play',
    pause: 'Pause',
    again: 'Play again',
    previous: 'Back',
    next: 'Next',
    step: 'Step {number}',
    count: '{current} of {total}',
    ...xConfig.components.stepPlayer?.labels,
    ...props.labels,
}));

const root = useTemplateRef<HTMLElement>('root');
const pointerOn = ref(false);
const focusOn = ref(false);
/** The pointer is held on the dots. */
const sliding = ref(false);
/** The last step has played to its end. */
const ended = ref(false);

let run: Animation | undefined;
let swipedFrom: { x: number; y: number } | undefined;

const total = computed(() => (typeof props.steps === 'number' ? props.steps : props.steps.length));
const list = computed(() => (typeof props.steps === 'number' ? [] : props.steps));
const step = computed<XStepPlayerStep | undefined>(() => list.value[index.value]);
const waiting = computed(() => props.pauseOnHover && (pointerOn.value || focusOn.value));
/** Nothing fills up in a player that people only step through by hand. */
const timed = computed(() => props.controls || props.autoplay || playing.value);
const button = computed(() => {
    if (playing.value) {
        return { icon: 'pause', label: text.value.pause } as const;
    }

    return ended.value ? ({ icon: 'reset', label: text.value.again } as const) : ({ icon: 'play', label: text.value.play } as const);
});

const fill = (words: string, values: Record<string, string | number>) => words.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
const count = computed(() => fill(text.value.count, { current: index.value + 1, total: total.value }));
const countShown = computed(() => props.showCount ?? (props.variant === 'dots' && total.value > props.max));

function nameOf(at: number): string {
    const number = fill(text.value.step, { number: at + 1 });

    return list.value[at] ? `${number}: ${list.value[at].title}` : number;
}

/** The nearest dots, which get smaller where there are more behind them. */
const dots = computed(() => {
    const shown = Math.min(props.max, total.value);
    const first = Math.min(Math.max(0, index.value - Math.floor(shown / 2)), total.value - shown);

    return Array.from({ length: shown }, (_, place) => {
        const at = first + place;
        const fromStart = first > 0 ? place : 2;
        const fromEnd = first + shown < total.value ? shown - 1 - place : 2;

        return { at, scale: [0.5, 0.75, 1][Math.min(2, fromStart, fromEnd)] };
    });
});

const sizes = {
    sm: { pill: 'h-8 gap-1.5 px-3', dot: 'h-6 w-1.5', open: 'w-7', line: 'h-1.5', round: 'size-8', icon: 'size-4' },
    md: { pill: 'h-11 gap-2 px-4', dot: 'h-7 w-2', open: 'w-11', line: 'h-2', round: 'size-11', icon: 'size-5' },
    lg: { pill: 'h-14 gap-2.5 px-5.5', dot: 'h-9 w-2.5', open: 'w-16', line: 'h-2.5', round: 'size-14', icon: 'size-6' },
};
const look = computed(() => {
    if (props.overlay) {
        return {
            pill: 'bg-black/80 text-white',
            round: 'bg-black/80 text-white',
            side: 'bg-black/80 text-white',
            todo: 'bg-white/50',
            track: 'bg-white/35',
            done: 'bg-white',
        };
    }

    return {
        pill: 'bg-muted',
        round: 'bg-primary text-primary-foreground',
        side: 'bg-muted text-foreground',
        todo: 'bg-border-strong',
        track: 'bg-border',
        done: 'bg-foreground',
    };
});
const focusRing = 'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** Fills the open step, and moves on once it is full. */
function start(): void {
    run?.cancel();
    run = undefined;

    const bar = root.value?.querySelector<HTMLElement>('[data-fill]');

    if (!bar?.animate || ended.value || !timed.value) {
        return;
    }

    const axis = props.variant === 'list' ? 'scaleY' : 'scaleX';

    run = bar.animate([{ transform: `${axis}(0)` }, { transform: `${axis}(1)` }], { duration: props.duration, fill: 'both' });
    run.onfinish = finish;
    hold();
}

function hold(): void {
    if (playing.value && !waiting.value) {
        run?.play();
    } else {
        run?.pause();
    }
}

function finish(): void {
    if (index.value < total.value - 1 || props.loop) {
        // One step on a loop starts over without its number changing.
        if (total.value === 1) {
            start();
        }

        index.value = (index.value + 1) % total.value;

        return;
    }

    ended.value = true;
    playing.value = false;
    emit('end');
}

function goTo(at: number): void {
    const next = props.loop ? (at + total.value) % total.value : Math.min(total.value - 1, Math.max(0, at));

    ended.value = false;

    if (next === index.value) {
        start();
    }

    index.value = next;
}

function toggle(): void {
    if (ended.value) {
        goTo(0);
        playing.value = true;
    } else {
        playing.value = !playing.value;
    }
}

const isRtl = () => getComputedStyle(root.value!).direction === 'rtl';

/** Goes to the dot that is nearest to the pointer. */
function goToNearest(event: PointerEvent): void {
    const found = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-dot]')].map((dot) => {
        const { left, right } = dot.getBoundingClientRect();

        return { at: Number(dot.dataset.dot), away: Math.max(left - event.clientX, event.clientX - right, 0) };
    });
    const nearest = found.reduce((best, dot) => (dot.away < best.away ? dot : best));

    if (nearest.at !== index.value) {
        goTo(nearest.at);
    }
}

function pressDots(event: PointerEvent): void {
    if (event.button !== 0) {
        return;
    }

    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    // With more steps than dots, the row moves along under the pointer, so only a press counts.
    sliding.value = dots.value.length === total.value;
    goToNearest(event);
}

function slideDots(event: PointerEvent): void {
    if (sliding.value) {
        goToNearest(event);
    }
}

function stepByKey(event: KeyboardEvent): void {
    const forward = isRtl() ? -1 : 1;
    const target = {
        ArrowRight: index.value + forward,
        ArrowLeft: index.value - forward,
        ArrowUp: index.value + 1,
        ArrowDown: index.value - 1,
        Home: 0,
        End: total.value - 1,
    }[event.key];

    if (target !== undefined) {
        event.preventDefault();
        goTo(target);
    }
}

function touch(event: PointerEvent): void {
    swipedFrom = event.pointerType === 'mouse' ? undefined : { x: event.clientX, y: event.clientY };
}

/** A swipe across the content goes to the next step or back. In stories, so does a tap on either side. */
function lift(event: PointerEvent): void {
    const moved = swipedFrom ? event.clientX - swipedFrom.x : 0;
    const forward = isRtl() ? 1 : -1;

    if (swipedFrom && Math.abs(moved) > 40 && Math.abs(moved) > Math.abs(event.clientY - swipedFrom.y)) {
        goTo(index.value + (Math.sign(moved) === forward ? 1 : -1));
    } else if (props.variant === 'bars' && Math.abs(moved) < 10 && !(event.target as Element).closest('a, button, input, select, textarea')) {
        const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
        const across = (event.clientX - box.left) / box.width;

        goTo(index.value + ((isRtl() ? 1 - across : across) < 1 / 3 ? -1 : 1));
    }

    swipedFrom = undefined;
}

function focusLeft(event: FocusEvent): void {
    focusOn.value = (event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null);
}

watch([playing, waiting], () => {
    // Played from outside after the end, it starts again.
    if (playing.value && ended.value) {
        goTo(0);
    }

    hold();
});
watch(index, () => (ended.value = false));
watch([index, () => props.duration, () => props.variant, timed], start, { flush: 'post' });

onMounted(() => {
    if (props.autoplay && motionOf(root.value) !== 'none') {
        playing.value = true;
    }

    start();
});
onBeforeUnmount(() => run?.cancel());
</script>

<template>
    <div ref="root" role="group" :aria-label="text.player" :class="cn('x-step-player relative flex w-full min-w-0 flex-col gap-5', props.class)">
        <div
            v-if="$slots.default"
            :aria-live="playing ? 'off' : 'polite'"
            class="min-w-0 touch-pan-y"
            @pointerenter="pointerOn = $event.pointerType === 'mouse'"
            @pointerleave="pointerOn = false"
            @focusin="focusOn = ($event.target as Element).matches(':focus-visible')"
            @focusout="focusLeft"
            @pointerdown="touch"
            @pointerup="lift"
        >
            <slot :index="index" :step="step" />
        </div>

        <ol v-if="variant === 'list'" class="flex flex-col">
            <li v-for="(item, at) in list" :key="at">
                <button type="button" :aria-current="at === index ? 'step' : undefined" :class="['flex w-full gap-3.5 rounded-md py-3 text-start', focusRing]" @click="goTo(at)">
                    <span aria-hidden="true" :class="['relative w-[3px] shrink-0 overflow-hidden rounded-pill', at < index ? look.done : look.track]">
                        <span v-if="at === index" data-fill :class="['absolute inset-0 origin-top rounded-pill', look.done]" />
                    </span>
                    <span class="flex min-w-0 flex-col gap-0.5">
                        <span :class="['font-medium transition-colors', at !== index && 'text-muted-foreground']">{{ item.title }}</span>
                        <span v-if="at === index && item.description" class="animate-fade-in text-sm text-muted-foreground">{{ item.description }}</span>
                    </span>
                </button>
            </li>
        </ol>

        <div v-else-if="variant === 'bars'" :class="['flex items-center gap-1.5', overlay && 'absolute inset-x-0 top-0 rounded-t-[inherit] bg-linear-to-b from-black/50 to-transparent p-3']">
            <button v-for="at in total" :key="at" type="button" :aria-label="nameOf(at - 1)" :aria-current="at - 1 === index ? 'step' : undefined" :class="['flex h-6 flex-1 items-center rounded-sm', focusRing]" @click="goTo(at - 1)">
                <span :class="['relative h-1 w-full overflow-hidden rounded-pill', at - 1 < index ? look.done : look.track]">
                    <span v-if="at - 1 === index" data-fill :class="['absolute inset-0 origin-left rounded-pill rtl:origin-right', look.done]" />
                </span>
            </button>
            <button v-if="controls" type="button" :aria-label="button.label" :class="['ms-1 flex size-8 shrink-0 items-center justify-center rounded-pill', overlay ? 'text-white' : 'text-foreground', focusRing]" @click="toggle">
                <XIcon :name="button.icon" class="size-4.5" aria-hidden="true" />
            </button>
        </div>

        <div
            v-if="$slots.caption || variant !== 'bars'"
            :class="['flex flex-wrap items-center gap-x-4 gap-y-3', overlay && variant === 'dots' && 'pointer-events-none absolute inset-x-4 bottom-4 *:pointer-events-auto', $slots.caption ? 'justify-between' : overlay && 'justify-center']"
        >
            <div v-if="$slots.caption" class="min-w-0 flex-[1_1_13rem]" :aria-live="playing ? 'off' : 'polite'"><slot name="caption" :index="index" :step="step" /></div>

            <div v-if="variant !== 'bars' && (variant === 'dots' || controls || arrows)" :class="['flex items-center gap-2', countShown && 'max-sm:flex-wrap max-sm:justify-center']">
                <button v-if="arrows" type="button" :aria-label="text.previous" :disabled="!loop && index === 0" :class="['flex shrink-0 items-center justify-center rounded-pill disabled:opacity-40', sizes[size].round, look.side, focusRing]" @click="goTo(index - 1)">
                    <XIcon name="chevronLeft" :class="[sizes[size].icon, 'rtl:-scale-x-100']" aria-hidden="true" />
                </button>
                <!-- The dots are too small to press one by one, so the whole row is one control. -->
                <span
                    v-if="variant === 'dots'"
                    role="slider"
                    tabindex="0"
                    :aria-label="text.player"
                    :aria-valuenow="index + 1"
                    aria-valuemin="1"
                    :aria-valuemax="total"
                    :aria-valuetext="nameOf(index)"
                    :class="['flex cursor-pointer touch-pan-y items-center rounded-pill select-none', sizes[size].pill, look.pill, focusRing]"
                    @pointerdown="pressDots"
                    @pointermove="slideDots"
                    @pointerup="sliding = false"
                    @pointercancel="sliding = false"
                    @keydown="stepByKey"
                >
                    <span
                        v-for="dot in dots"
                        :key="dot.at"
                        :data-dot="dot.at"
                        :class="['flex items-center transition-[width] duration-(--x-motion-duration) ease-motion', sizes[size].dot, dot.at === index && sizes[size].open]"
                    >
                        <span
                            :class="['relative w-full overflow-hidden rounded-pill transition-[scale] duration-(--x-motion-duration)', sizes[size].line, dot.at === index ? look.track : dot.at < index ? look.done : look.todo]"
                            :style="{ scale: dot.scale }"
                        >
                            <span v-if="dot.at === index" data-fill :class="['absolute inset-0 origin-left rounded-pill rtl:origin-right', look.done]" />
                        </span>
                    </span>
                </span>
                <span v-if="countShown" :class="['px-1 text-sm whitespace-nowrap tabular-nums max-sm:order-last max-sm:basis-full max-sm:text-center', overlay ? 'text-white' : 'text-muted-foreground']">{{ count }}</span>
                <button v-if="arrows" type="button" :aria-label="text.next" :disabled="!loop && index === total - 1" :class="['flex shrink-0 items-center justify-center rounded-pill disabled:opacity-40', sizes[size].round, look.side, focusRing]" @click="goTo(index + 1)">
                    <XIcon name="chevronRight" :class="[sizes[size].icon, 'rtl:-scale-x-100']" aria-hidden="true" />
                </button>
                <button v-if="controls" type="button" :aria-label="button.label" :class="['x-press flex shrink-0 items-center justify-center rounded-pill', sizes[size].round, look.round, focusRing]" @click="toggle">
                    <XIcon :name="button.icon" :class="sizes[size].icon" aria-hidden="true" />
                </button>
            </div>
        </div>
    </div>
</template>
