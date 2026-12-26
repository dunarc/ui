<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { motionTime } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { formatTime, usePlayer, xSpeeds, XSkipIcon } from '@/components/x/playlist';
import { madeUpPeaks, readPeaks } from './peaks';
import type { XAudioLabels, XAudioVariant } from './types';
import XAudioButton from './XAudioButton.vue';
import XAudioLine from './XAudioLine.vue';

const props = withDefaults(
    defineProps<{
        src: string;
        title: string;
        /** Under the title, such as who is speaking. */
        description?: string;
        /** Over the title, such as the number of an episode. Only on a card. */
        eyebrow?: string;
        /** A square picture. */
        cover?: string;
        /** `card` with everything, `compact` that opens on a press, `inline` for lists and forms, `note` for a chat, or a `bar` at the bottom of the screen. */
        variant?: XAudioVariant;
        /** Shows the shape of the sound. Without it, a plain line. */
        wave?: boolean;
        /** The shape, as numbers from 0 to 1. Without them the browser reads the file, up to 15 MB. */
        peaks?: number[];
        /** Seconds, until the file itself is read. */
        length?: number;
        /** A voice note from the person looking at it. */
        own?: boolean;
        /** A button that saves the file, or the name to save it under. */
        download?: boolean | string;
        autoplay?: boolean;
        loop?: boolean;
        /** What the browser reads before someone presses play. */
        preload?: 'none' | 'metadata' | 'auto';
        /** 0.75, 1, 1.25, 1.5 and 2 by default. */
        speeds?: number[];
        /** Keeps the speed for the next file, on this device. */
        rememberSpeed?: boolean;
        /** Seconds that the back and forward buttons move. */
        step?: number;
        labels?: Partial<XAudioLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        variant: 'card',
        wave: true,
        download: true,
        preload: 'metadata',
        rememberSpeed: true,
        step: 15,
        ...xConfig.components.audioPlayer,
        speeds: () => xConfig.components.audioPlayer?.speeds ?? xSpeeds,
        labels: undefined,
    },
);

const emit = defineEmits<{
    /** It has played to the end. Change `src` now, and the next one plays by itself. */
    end: [];
    /** The cross on a bar was pressed. */
    close: [];
}>();

defineSlots<{
    /** Under a card, such as a playlist. */
    default?: () => unknown;
    /** In place of the picture. */
    cover?: () => unknown;
}>();

/** Seconds from the start. Change it to go to another moment. */
const time = defineModel<number>('time', { default: 0 });
const playing = defineModel<boolean>('playing', { default: false });
/** A compact player or a bar shows everything. */
const open = defineModel<boolean>('open', { default: false });

const text = computed<XAudioLabels>(() => ({
    play: 'Play',
    pause: 'Pause',
    back: 'Back {seconds} seconds',
    forward: 'Forward {seconds} seconds',
    seek: 'Go to a moment',
    position: '{time} of {length}',
    speed: 'Speed, {speed}',
    download: 'Download',
    more: 'Show more',
    less: 'Show less',
    close: 'Close',
    loading: 'Loading',
    failed: 'This recording did not load.',
    retry: 'Try again',
    ...xConfig.components.audioPlayer?.labels,
    ...props.labels,
}));

const root = useTemplateRef<HTMLElement>('root');
const audio = useTemplateRef<HTMLAudioElement>('audio');

const { started, waiting, failed, length: total, speed, play, pause, toggle, seek, retry, on } = usePlayer({
    media: audio,
    time,
    playing,
    source: () => props.src,
    length: () => props.length,
    // Nobody can see or change the speed of a line in a list, so it plays at its own.
    rememberSpeed: () => props.rememberSpeed && props.variant !== 'inline',
    onEnd: () => emit('end'),
});

/** The shape of the sound */
const read = ref<number[]>();
const shape = computed(() => {
    if (!props.wave || props.variant === 'inline') {
        return undefined;
    }

    return props.peaks ?? read.value ?? madeUpPeaks(props.title, 200);
});

let watcher: IntersectionObserver | undefined;

async function draw(): Promise<void> {
    const address = props.src;

    try {
        const peaks = await readPeaks(address);

        if (address === props.src) {
            read.value = peaks;
        }
    } catch {
        // The made-up bars stay.
    }
}

/** Reads the file for its shape once it is nearly in view, so a long chat doesn't load every voice note. */
function drawWhenSeen(): void {
    watcher?.disconnect();
    read.value = undefined;

    if (!shape.value || props.peaks || props.variant === 'bar' || typeof IntersectionObserver === 'undefined') {
        return;
    }

    watcher = new IntersectionObserver(
        ([entry]) => {
            if (entry?.isIntersecting) {
                watcher?.disconnect();
                void draw();
            }
        },
        { rootMargin: '200px' },
    );
    watcher.observe(root.value!);
}

watch(() => [props.src, props.wave], drawWhenSeen, { flush: 'post' });
onMounted(() => {
    drawWhenSeen();

    if (props.autoplay) {
        void play();
    }
});
onBeforeUnmount(() => watcher?.disconnect());

/** Opens or closes, with every part gliding from its old place to its new one. */
async function flip(): Promise<void> {
    const parts = [...(root.value?.querySelectorAll<HTMLElement>('[data-part]') ?? [])];
    const boxOf = (element: HTMLElement) => element.getBoundingClientRect();
    const before = new Map(parts.map((part) => [part.dataset.part, boxOf(part)]));
    const height = root.value?.offsetHeight ?? 0;

    [root.value, ...parts].forEach((element) => element?.getAnimations?.({ subtree: false }).forEach((animation) => animation instanceof CSSTransition || animation.cancel()));
    open.value = !open.value;
    await nextTick();

    const duration = motionTime(root.value, 'spring-duration');

    if (!root.value?.animate || !duration) {
        return;
    }

    const timing = { duration, easing: getComputedStyle(root.value).getPropertyValue('--x-motion-spring') || 'ease-out' };

    if (props.variant === 'compact') {
        root.value.animate([{ height: `${height}px` }, { height: `${root.value.offsetHeight}px` }], timing);
    }

    root.value.querySelectorAll<HTMLElement>('[data-part]').forEach((part) => {
        const from = before.get(part.dataset.part);
        const to = boxOf(part);

        if (from && to.width && to.height) {
            const place = `translate(${from.left - to.left}px, ${from.top - to.top}px)`;
            // Words keep their size, and the rest grows.
            const size = part.dataset.part === 'words' ? '' : ` scale(${from.width / to.width}, ${from.height / to.height})`;

            part.animate([{ transform: place + size, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], timing);
        }
    });
}

function nextSpeed(): void {
    speed.value = props.speeds[(props.speeds.indexOf(speed.value) + 1) % props.speeds.length] ?? 1;
}

function close(): void {
    pause();
    emit('close');
}

const now = computed(() => formatTime(time.value));
const left = computed(() => `-${formatTime(total.value - time.value)}`);
const backLabel = computed(() => text.value.back.replace('{seconds}', String(props.step)));
const forwardLabel = computed(() => text.value.forward.replace('{seconds}', String(props.step)));
const speedLabel = computed(() => text.value.speed.replace('{speed}', `${speed.value}×`));
const fileName = computed(() => (typeof props.download === 'string' ? props.download : ''));

/** What every line needs, whatever it looks like. */
const line = computed(() => ({
    time: time.value,
    length: total.value,
    playing: playing.value,
    peaks: shape.value,
    step: 5,
    label: text.value.seek,
    position: text.value.position,
}));
const main = computed(() => ({ playing: playing.value, waiting: waiting.value, labels: text.value }));
/** The bar turns into a card while it is open. */
const layout = computed(() => (props.variant === 'bar' && open.value ? 'card' : props.variant));

const round = `flex shrink-0 items-center justify-center rounded-full transition-colors hover:bg-muted ${focusClass}`;
const coverClass = 'flex shrink-0 items-center justify-center overflow-hidden bg-muted text-muted-foreground *:size-full *:object-cover';

defineExpose({ play, pause, seek });
</script>

<template>
    <div
        ref="root"
        role="group"
        :aria-label="title"
        :class="
            cn(
                'x-audio-player relative w-full min-w-0',
                layout === 'card' && 'flex flex-col gap-5 rounded-card border border-border bg-card p-5',
                variant === 'compact' && 'grid max-w-90 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-y-2.5 overflow-hidden rounded-card border border-border bg-card p-3.5',
                variant === 'inline' && 'flex items-center gap-3',
                variant === 'note' && ['flex max-w-75 items-center gap-3 rounded-card py-2.5 ps-2.5 pe-3.5', own ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'],
                variant === 'bar' && 'fixed inset-x-3 bottom-3 z-40 mx-auto w-auto max-w-2xl animate-pop-in overflow-hidden rounded-card border border-border bg-card shadow-menu',
                props.class,
            )
        "
    >
        <audio ref="audio" :src="src" :preload="preload" :loop="loop" class="hidden" v-on="on" />

        <template v-if="layout === 'card'">
            <div class="flex flex-wrap items-center gap-4">
                <span v-if="cover || $slots.cover" :class="[coverClass, 'size-28 rounded-xl max-sm:size-20']"><slot name="cover"><img :src="cover" alt="" /></slot></span>
                <div class="flex min-w-0 flex-[1_1_9rem] flex-col gap-0.5">
                    <p v-if="eyebrow" class="text-sm text-muted-foreground">{{ eyebrow }}</p>
                    <p class="text-xl leading-snug font-semibold text-balance">{{ title }}</p>
                    <p v-if="description" class="text-sm text-muted-foreground">{{ description }}</p>
                </div>
                <button v-if="variant === 'bar'" type="button" :class="[round, 'size-9 self-start']" :aria-label="text.less" aria-expanded="true" @click="flip"><XIcon name="chevronDown" class="size-4.5" /></button>
            </div>

            <div dir="ltr" :class="['flex flex-col', wave ? 'gap-1.5' : 'gap-2.5']">
                <XAudioLine v-bind="line" :bars="72" @seek="seek" />
                <div class="flex justify-between text-sm text-muted-foreground tabular-nums"><span>{{ now }}</span><span>{{ left }}</span></div>
            </div>

            <p v-if="failed" role="alert" class="flex flex-wrap items-center gap-2 text-sm text-destructive">
                <XIcon name="error" class="size-4.5" />{{ text.failed }}
                <button type="button" :class="['font-medium underline underline-offset-4', focusClass]" @click="retry">{{ text.retry }}</button>
            </p>

            <div dir="ltr" class="flex items-center justify-center gap-2.5 max-sm:gap-1">
                <button type="button" :class="[round, 'h-10 w-13 text-sm font-medium tabular-nums']" :aria-label="speedLabel" @click="nextSpeed">{{ speed }}×</button>
                <button type="button" :class="[round, 'size-11']" :aria-label="backLabel" @click="seek(time - step)"><XSkipIcon back :seconds="step" class="size-6.5" /></button>
                <XAudioButton v-bind="main" class="size-15" @click="toggle" />
                <button type="button" :class="[round, 'size-11']" :aria-label="forwardLabel" @click="seek(time + step)"><XSkipIcon :seconds="step" class="size-6.5" /></button>
                <a v-if="download" :href="src" :download="fileName" :class="[round, 'h-10 w-13']" :aria-label="text.download"><XIcon name="download" class="size-5" /></a>
                <!-- Keeps play in the middle. -->
                <span v-else class="w-13" />
            </div>

            <div v-if="$slots.default" class="-mx-2 -mb-2 border-t border-border pt-2"><slot /></div>
        </template>

        <template v-else-if="variant === 'compact'">
            <button type="button" :aria-expanded="open" :class="['col-span-2 col-start-1 row-start-1 flex min-w-0 items-center gap-3 rounded-lg pe-1 text-start', focusClass]" @click="flip">
                <span data-part="cover" :class="[coverClass, 'rounded-lg', open ? 'size-18' : 'size-12']">
                    <slot name="cover"><img v-if="cover" :src="cover" alt="" /><XIcon v-else name="audio" class="size-5!" /></slot>
                </span>
                <span data-part="words" class="flex min-w-0 flex-col">
                    <span class="truncate font-medium">{{ title }}</span>
                    <span v-if="description" class="truncate text-sm text-muted-foreground">{{ description }}</span>
                </span>
                <span class="sr-only">{{ open ? text.less : text.more }}</span>
            </button>

            <button v-if="open" type="button" tabindex="-1" aria-hidden="true" :class="[round, 'col-start-3 row-start-1 size-9 animate-fade-in self-start']" @click="flip"><XIcon name="chevronUp" class="size-4.5" /></button>

            <XAudioLine data-part="line" dir="ltr" v-bind="line" :bars="56" :class="['col-span-3 row-start-2', wave && (open ? 'my-1 h-13' : 'h-6.5'), !wave && open && 'my-1.5']" @seek="seek" />

            <div v-if="open" dir="ltr" class="col-span-3 row-start-3 flex animate-fade-in justify-between text-sm text-muted-foreground tabular-nums"><span>{{ now }}</span><span>{{ left }}</span></div>

            <div dir="ltr" :class="['flex items-center justify-center', open ? 'col-span-3 col-start-1 row-start-4 gap-2' : 'col-start-3 row-start-1']">
                <button data-part="back" type="button" :class="[round, 'h-11', open ? 'w-11' : 'w-9']" :aria-label="backLabel" @click="seek(time - step)"><XSkipIcon back :seconds="step" /></button>
                <XAudioButton data-part="play" v-bind="main" :class="open ? 'size-14' : 'size-11'" @click="toggle" />
                <button data-part="forward" type="button" :class="[round, 'h-11', open ? 'w-11' : 'w-9']" :aria-label="forwardLabel" @click="seek(time + step)"><XSkipIcon :seconds="step" /></button>
            </div>

            <template v-if="open">
                <button type="button" :class="[round, 'z-1 col-start-1 row-start-4 h-11 w-12 animate-fade-in justify-self-start text-sm font-medium tabular-nums']" :aria-label="speedLabel" @click="nextSpeed">{{ speed }}×</button>
                <a v-if="download" :href="src" :download="fileName" :class="[round, 'z-1 col-start-3 row-start-4 size-11 animate-fade-in justify-self-end']" :aria-label="text.download"><XIcon name="download" class="size-5" /></a>
            </template>

            <p v-if="failed" role="alert" class="col-span-3 row-start-5 text-sm text-destructive">{{ text.failed }} <button type="button" :class="['font-medium underline underline-offset-4', focusClass]" @click="retry">{{ text.retry }}</button></p>
        </template>

        <template v-else-if="variant === 'inline'">
            <XAudioButton v-bind="main" class="size-10" @click="toggle" />
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                <div class="flex items-baseline justify-between gap-3 text-sm">
                    <span class="truncate font-medium">{{ title }}</span>
                    <span v-if="failed" role="alert" class="shrink-0 text-destructive">{{ text.failed }} <button type="button" :class="['font-medium underline underline-offset-4', focusClass]" @click="retry">{{ text.retry }}</button></span>
                    <span v-else class="shrink-0 text-muted-foreground tabular-nums">{{ started || time ? `${now} / ${formatTime(total)}` : formatTime(total) }}</span>
                </div>
                <XAudioLine dir="ltr" v-bind="line" @seek="seek" />
            </div>
        </template>

        <template v-else-if="variant === 'note'">
            <XAudioButton v-bind="main" :inverted="own" class="size-10" @click="toggle" />
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                <XAudioLine dir="ltr" v-bind="line" :bars="34" :class="[wave ? 'h-7' : 'my-3', own && 'focus-visible:outline-primary-foreground']" @seek="seek" />
                <div :class="['flex h-4 items-center justify-between text-xs tabular-nums', own ? 'opacity-85' : 'text-muted-foreground']">
                    <span v-if="failed" role="alert">{{ text.failed }} <button type="button" class="font-medium underline underline-offset-2" @click="retry">{{ text.retry }}</button></span>
                    <template v-else>
                        <!-- The length first, then the time as it plays. -->
                        <span>{{ playing || time ? now : formatTime(total) }}</span>
                        <button v-if="playing || (started && speed !== 1)" type="button" :aria-label="speedLabel" class="relative rounded-sm font-medium outline-none before:absolute before:-inset-x-3 before:-inset-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current" @click="nextSpeed">{{ speed }}×</button>
                    </template>
                </div>
            </div>
        </template>

        <template v-else>
            <div class="flex items-center gap-1 p-2.5 ps-3">
                <button type="button" aria-expanded="false" :class="['flex min-w-0 flex-1 items-center gap-3 rounded-lg text-start', focusClass]" @click="flip">
                    <span :class="[coverClass, 'size-10.5 rounded-md']"><slot name="cover"><img v-if="cover" :src="cover" alt="" /><XIcon v-else name="audio" class="size-5!" /></slot></span>
                    <span class="flex min-w-0 flex-col">
                        <span class="truncate text-sm font-medium">{{ title }}</span>
                        <span v-if="failed" role="alert" class="truncate text-xs text-destructive">{{ text.failed }}</span>
                        <span v-else-if="description" class="truncate text-xs text-muted-foreground">{{ description }}</span>
                    </span>
                    <span class="sr-only">{{ text.more }}</span>
                </button>
                <button type="button" :class="[round, 'size-10']" :aria-label="backLabel" @click="seek(time - step)"><XSkipIcon back :seconds="step" /></button>
                <XAudioButton v-bind="main" class="size-10" @click="failed ? retry() : toggle()" />
                <button type="button" :class="[round, 'size-10']" :aria-label="text.close" @click="close"><XIcon name="close" class="size-4.5" /></button>
            </div>
            <XAudioLine dir="ltr" v-bind="line" :peaks="undefined" class="rounded-none before:-top-1 before:bottom-0" @seek="seek" />
        </template>
    </div>
</template>
