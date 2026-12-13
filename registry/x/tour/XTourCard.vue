<script setup lang="ts">
import { FocusScope } from 'reka-ui';
import { computed, onMounted, ref, useId, useTemplateRef } from 'vue';
import { XButton } from '@/components/x/button';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { xTourLabels } from './labels';
import type { Placed } from './place';
import type { XTourProgress, XTourStep } from './types';

const props = defineProps<{
    step: XTourStep;
    index: number;
    total: number;
    labels: typeof xTourLabels;
    progress: XTourProgress;
    /** Beside the element. Without it the card is in the middle, or docked at the bottom on phones. */
    placed?: Placed;
    /** Docked at the bottom of the screen, on phones. */
    docked: boolean;
    /** Not measured yet, so hidden for a moment. */
    measuring: boolean;
    dismissible: boolean;
    /** Tab may leave the card, because the element can be used. */
    interactive: boolean;
    /** The content comes from a slot, so the card is named by the step's title instead. */
    custom?: boolean;
    /** A CSS width, such as '20rem'. Phones dock the card across the whole screen instead. */
    width: string;
}>();

const emit = defineEmits<{ next: []; back: []; skip: []; close: [] }>();

defineSlots<{ default?: () => unknown }>();

const id = useId();
const root = useTemplateRef<HTMLElement>('root');
const nextButton = useTemplateRef<{ $el: HTMLElement }>('nextButton');
const video = useTemplateRef<HTMLVideoElement>('video');
const last = computed(() => props.index === props.total - 1);
const waits = computed(() => props.step.advanceOn === 'click');
const image = computed(() => (typeof props.step.image === 'string' ? { src: props.step.image, alt: '' } : props.step.image));
const sources = computed(() => (typeof props.step.video === 'string' ? [{ src: props.step.video, type: undefined }] : (props.step.video ?? [])));
/** Clips only start by themselves when motion is on. Otherwise the poster shows with a play button. */
const playing = ref(false);

onMounted(() => {
    if (props.step.video && motionOf(root.value) !== 'none') {
        toggle();
    }
});

function toggle(): void {
    const clip = video.value;

    if (!clip) {
        return;
    }

    if (clip.paused) {
        playing.value = true;
        clip.play().catch(() => (playing.value = false));
    } else {
        clip.pause();
        playing.value = false;
    }
}

/** Focus goes to Next, or to the card itself while it waits for a click on the element. */
function focusFirst(event: Event): void {
    event.preventDefault();
    (nextButton.value?.$el ?? root.value)?.focus({ preventScroll: true });
}

const arrowSide = { top: 'bottom-[-7px] border-r border-b', bottom: 'top-[-7px] border-t border-l', left: 'right-[-7px] border-t border-r', right: 'left-[-7px] border-b border-l' } as const;

defineExpose({ el: root });
</script>

<template>
    <FocusScope as-child :trapped="!interactive" loop @mount-auto-focus="focusFirst">
        <div
            ref="root"
            role="dialog"
            aria-modal="false"
            tabindex="-1"
            :aria-labelledby="custom ? undefined : `${id}-title`"
            :aria-label="custom ? step.title : undefined"
            :aria-describedby="step.text && !custom ? `${id}-text` : undefined"
            :data-side="placed?.side"
            :class="
                cn(
                    'x-tour-card pointer-events-auto fixed border border-border bg-popover p-4 text-sm text-popover-foreground shadow-menu outline-none',
                    docked
                        ? 'inset-x-0 bottom-0 rounded-t-card border-x-0 border-b-0 pb-[max(1.5rem,env(safe-area-inset-bottom))]'
                        : 'max-w-[calc(100vw-1rem)] animate-pop-in rounded-lg motion-reduce:animate-none',
                    !docked && !placed && 'top-1/2 left-1/2 -translate-1/2',
                    measuring && 'opacity-0',
                )
            "
            :style="docked ? undefined : placed ? { width, left: `${placed.x}px`, top: `${placed.y}px` } : { width }"
        >
            <span
                v-if="placed && !docked"
                aria-hidden="true"
                :class="cn('absolute size-3 rotate-45 border-border bg-popover', arrowSide[placed.side])"
                :style="placed.side === 'top' || placed.side === 'bottom' ? { left: `${placed.arrow - 6}px` } : { top: `${placed.arrow - 6}px` }"
            />
            <div v-if="step.video" class="relative mb-3 aspect-[16/10] overflow-hidden rounded-md bg-muted">
                <video
                    ref="video"
                    :poster="step.poster"
                    muted
                    loop
                    playsinline
                    preload="metadata"
                    aria-hidden="true"
                    class="size-full object-cover"
                >
                    <source v-for="source in sources" :key="source.src" :src="source.src" :type="source.type" />
                </video>
                <XButton
                    icon
                    size="xs"
                    severity="secondary"
                    :aria-label="playing ? labels.pause : labels.play"
                    :class="cn('absolute rounded-full border-0 bg-white/90 text-neutral-900 hover:bg-white', playing ? 'bottom-2 left-2' : 'top-1/2 left-1/2 size-12 -translate-1/2')"
                    @click="toggle"
                >
                    <XIcon :name="playing ? 'pause' : 'play'" :class="playing ? 'size-4' : 'size-5 fill-current'" />
                </XButton>
            </div>
            <img v-else-if="image" :src="image.src" :alt="image.alt ?? ''" class="mb-3 aspect-[16/10] w-full rounded-md bg-muted object-cover" />
            <slot>
                <h2 :id="`${id}-title`" class="pe-8 text-[0.9375rem]/snug font-semibold">{{ step.title }}</h2>
                <p v-if="step.text" :id="`${id}-text`" class="mt-1 text-muted-foreground">{{ step.text }}</p>
            </slot>
            <div class="mt-3 flex items-center gap-1.5">
                <span v-if="progress === 'text'" class="me-auto text-muted-foreground tabular-nums">{{ labels.progress(index + 1, total) }}</span>
                <span v-else-if="progress === 'dots'" class="me-auto flex items-center gap-1" role="img" :aria-label="labels.progress(index + 1, total)">
                    <span v-for="dot in total" :key="dot" :class="cn('h-1.5 rounded-full transition-[width] motion-reduce:transition-none', dot === index + 1 ? 'w-4 bg-foreground' : 'w-1.5 bg-border')" />
                </span>
                <span v-else class="me-auto h-1 w-18 overflow-hidden rounded-full bg-border" role="img" :aria-label="labels.progress(index + 1, total)">
                    <span class="block h-full rounded-full bg-foreground transition-[width] motion-reduce:transition-none" :style="{ width: `${((index + 1) / total) * 100}%` }" />
                </span>
                <XButton v-if="!last" size="xs" severity="neutral" scheme="ghost" @click="emit('skip')">{{ labels.skip }}</XButton>
                <XButton v-if="index > 0" size="xs" severity="secondary" @click="emit('back')">{{ labels.back }}</XButton>
                <XButton v-if="!waits" ref="nextButton" size="xs" @click="emit('next')">{{ last ? labels.done : labels.next }}</XButton>
            </div>
            <XButton
                v-if="dismissible"
                icon
                size="xs"
                severity="neutral"
                scheme="ghost"
                :aria-label="labels.close"
                :class="cn('absolute end-2.5 top-2.5 size-8', (step.video || image) && 'end-6 top-6 rounded-full bg-white/90 text-neutral-900 hover:bg-white')"
                @click="emit('close')"
            >
                <XIcon name="close" class="size-4" />
            </XButton>
        </div>
    </FocusScope>
</template>
