<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XDateTime, type XDateTimeValue } from '@/components/x/date-time';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { motionTime } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XSelectButton } from '@/components/x/select-button';
import { inkPath, inkToPng, inkToSvg, nameToPng, type XInkStroke } from './ink';
import { signatureInks, signaturePadLabels } from './labels';
import type { XInkColor, XInkPoint, XSignaturePadLabels } from './types';

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Only shows the signature, with who signed and when. */
        readonly?: boolean;
        /** Adds a hidden input for native form submission. */
        name?: string;
        /** The person signing. Fills in the typed signature, and shows under a signature that can't be changed. */
        signer?: string;
        /** When it was signed, shown beside the name. */
        signedAt?: XDateTimeValue | string;
        /** People can type their name instead of drawing, such as with a keyboard or a screen reader. */
        typing?: boolean;
        /** A drawing is saved as PNG or SVG. A typed name is always PNG. */
        format?: 'png' | 'svg';
        /** The inks to pick from. With one, there is nothing to pick. */
        colors?: XInkColor[];
        /** The thickest the line gets, in pixels. */
        pen?: number;
        /** The font of a typed signature. */
        font?: string;
        /** The line to sign on. */
        guide?: boolean;
        /** Width divided by height. */
        ratio?: number;
        labels?: Partial<XSignaturePadLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        typing: true,
        format: 'png',
        pen: 4.5,
        font: '"Snell Roundhand", "Segoe Script", "Apple Chancery", "Brush Script MT", cursive',
        guide: true,
        ratio: 2.8,
        ...xConfig.components.signaturePad,
        colors: () => xConfig.components.signaturePad?.colors ?? signatureInks,
        labels: undefined,
    },
);

/** The signature as the address of a picture, ready to save or put in an <img>. Empty until someone signs. */
const model = defineModel<string | null>({ default: '' });

const text = computed<XSignaturePadLabels>(() => ({
    ...signaturePadLabels,
    ...xConfig.components.signaturePad?.labels,
    ...props.labels,
}));

const way = ref<'draw' | 'type'>('draw');
const ways = computed(() => [
    { value: 'draw', label: text.value.draw },
    { value: 'type', label: text.value.type },
]);
const color = ref(props.colors[0]?.value ?? '#0d0d0d');
const written = ref(props.signer ?? '');
const strokes = shallowRef<XInkStroke[]>([]);
/** The pad's width when the first stroke began. The ink scales with the pad from there. */
const width = ref(640);
/** A small pad, as on a phone, gets a finer line. */
const nib = computed(() => props.pen * Math.min(1, Math.max(0.6, width.value / 560)));
const surface = useTemplateRef<HTMLElement>('surface');

/** The last picture made here. Any other value came from outside, such as a saved signature. */
let own = '';
let drawing = false;
let rewind = 0;

const saved = ref(model.value || '');
const editable = computed(() => !props.readonly && !props.disabled);
const empty = computed(() => !saved.value && strokes.value.length === 0);
const status = computed(() => (model.value ? text.value.signed : text.value.empty));

function save(): void {
    if (way.value === 'type') {
        own = written.value.trim() ? nameToPng(written.value.trim(), color.value, props.font) : '';
    } else if (strokes.value.length > 0) {
        own = (props.format === 'svg' ? inkToSvg : inkToPng)(strokes.value, color.value, nib.value);
    } else {
        own = saved.value;
    }

    model.value = own;
}

function pointsOf(event: PointerEvent): XInkPoint[] {
    const box = surface.value!.getBoundingClientRect();
    const scale = width.value / box.width;
    // The browser sends moves in batches. Every one of them keeps a quick signature round.
    const moves = event.getCoalescedEvents?.() ?? [];

    return (moves.length > 0 ? moves : [event]).map((move) => [(move.clientX - box.left) * scale, (move.clientY - box.top) * scale, move.timeStamp]);
}

function start(event: PointerEvent): void {
    if (!editable.value || !event.isPrimary || event.button !== 0) {
        return;
    }

    event.preventDefault();
    stopRewind();
    surface.value!.setPointerCapture(event.pointerId);

    if (strokes.value.length === 0) {
        saved.value = '';
        width.value = surface.value!.clientWidth || 640;
    }

    const points = pointsOf(event).slice(-1);

    drawing = true;
    strokes.value = [...strokes.value, { points, path: inkPath(points, nib.value) }];
}

function move(event: PointerEvent): void {
    if (!drawing || !event.isPrimary) {
        return;
    }

    const points = [...strokes.value.at(-1)!.points];

    pointsOf(event).forEach(([x, y, time]) => {
        const before = points.at(-1)!;

        // Skips the tiny steps of a resting hand, and takes out a little of its wobble.
        if (Math.hypot(x - before[0], y - before[1]) >= 1.5) {
            points.push([before[0] + (x - before[0]) * 0.7, before[1] + (y - before[1]) * 0.7, time]);
        }
    });

    strokes.value = [...strokes.value.slice(0, -1), { points, path: inkPath(points, nib.value) }];
}

function end(): void {
    if (drawing) {
        drawing = false;
        save();
    }
}

function undo(): void {
    stopRewind();
    strokes.value = strokes.value.slice(0, -1);
    save();
}

/** A new signature can start while the old one is still rewinding. */
function stopRewind(): void {
    if (rewind) {
        cancelAnimationFrame(rewind);
        rewind = 0;
        strokes.value = [];
    }
}

/** Empties the pad. A drawing rewinds, stroke by stroke. */
function clear(): void {
    stopRewind();
    saved.value = '';
    written.value = '';
    own = '';
    model.value = '';

    const all = strokes.value;
    const total = all.reduce((count, stroke) => count + stroke.points.length, 0);
    const time = motionTime(surface.value, 'duration-slow');
    const from = performance.now();

    if (time === 0) {
        strokes.value = [];

        return;
    }

    const step = (now: number) => {
        let left = Math.ceil(total * (1 - Math.min(1, Math.max(0, now - from) / time)));

        strokes.value = all.flatMap((stroke) => {
            const points = stroke.points.slice(0, Math.max(0, left));

            left -= stroke.points.length;

            return points.length > 0 ? [{ points, path: inkPath(points, nib.value) }] : [];
        });
        rewind = strokes.value.length > 0 ? requestAnimationFrame(step) : 0;
    };

    rewind = requestAnimationFrame(step);
}

function choose(next: string): void {
    color.value = next;

    if (model.value && !saved.value) {
        save();
    }
}

function changeWay(next: unknown): void {
    stopRewind();
    way.value = next === 'type' ? 'type' : 'draw';

    if (way.value === 'type' && !written.value) {
        written.value = props.signer ?? '';
    }

    save();
}

watch(written, () => {
    if (way.value === 'type') {
        save();
    }
});

// The typed signature follows the name field beside it, until someone changes it here.
watch(
    () => props.signer,
    (next, before) => {
        if (written.value === (before ?? '')) {
            written.value = next ?? '';
        }
    },
);

watch(model, (next) => {
    if ((next ?? '') !== own) {
        stopRewind();
        own = next ?? '';
        saved.value = own;
        strokes.value = [];
        written.value = props.signer ?? '';
        way.value = 'draw';
    }
});

onBeforeUnmount(() => cancelAnimationFrame(rewind));

defineExpose({ clear, undo });
</script>

<template>
    <XField group :id="id" :label="label" :hint="hint" :error="error" :required="required" :class="props.class">
        <template v-if="editable && typing" #label-aside>
            <XSelectButton size="sm" :model-value="way" :options="ways" :aria-label="text.way" class="ms-auto w-fit" @update:model-value="changeWay" />
        </template>
        <template #default="{ control }">
            <div
                :id="control.id"
                role="group"
                :aria-labelledby="control['aria-labelledby']"
                :aria-label="label ? undefined : text.signed"
                :aria-describedby="control['aria-describedby']"
                :data-invalid="error ? '' : undefined"
                :class="
                    cn(
                        'x-signature-pad @container relative overflow-hidden rounded-lg border border-field-border bg-field transition-colors has-[input:focus-visible]:border-ring',
                        editable && !error && 'hover:border-border-strong',
                        error && 'border-destructive',
                        disabled && 'opacity-50',
                    )
                "
            >
                <div class="relative w-full" :style="{ aspectRatio: ratio }">
                    <template v-if="guide && !readonly">
                        <span class="pointer-events-none absolute inset-x-6 bottom-1/4 border-b border-dashed border-border-strong" aria-hidden="true" />
                        <XIcon name="close" class="pointer-events-none absolute start-6 bottom-[calc(25%+0.375rem)] size-4 text-muted-foreground" aria-hidden="true" />
                    </template>
                    <input
                        v-if="way === 'type'"
                        v-model="written"
                        type="text"
                        autocomplete="name"
                        :aria-label="text.name"
                        :placeholder="text.name"
                        :disabled="!editable"
                        class="absolute inset-x-6 bottom-[calc(25%-0.75rem)] h-[2em] bg-transparent ps-8 text-[clamp(1.75rem,8cqw,2.875rem)] outline-none placeholder:text-muted-foreground dark:hue-rotate-180 dark:invert"
                        :style="{ color, fontFamily: font }"
                    />
                    <div
                        v-else
                        ref="surface"
                        :class="['absolute inset-0 select-none', editable && 'cursor-crosshair touch-none']"
                        @pointerdown="start"
                        @pointermove="move"
                        @pointerup="end"
                        @pointercancel="end"
                    >
                        <img v-if="saved" :src="saved" :alt="text.signed" draggable="false" class="pointer-events-none absolute inset-0 m-auto size-full object-contain px-14 py-[6%] dark:hue-rotate-180 dark:invert" />
                        <svg v-else :viewBox="`0 0 ${width} ${width / ratio}`" class="pointer-events-none size-full dark:hue-rotate-180 dark:invert" aria-hidden="true">
                            <path v-for="(stroke, index) in strokes" :key="index" :d="stroke.path" :fill="color" />
                        </svg>
                    </div>
                    <span v-if="empty && way === 'draw' && editable && text.here" class="pointer-events-none absolute inset-x-6 top-[calc(75%+0.5rem)] truncate text-xs text-muted-foreground">{{ text.here }}</span>
                    <div v-if="editable && !empty && way === 'draw'" class="absolute end-2 top-2 flex gap-0.5">
                        <XButton v-if="strokes.length" icon size="xs" severity="neutral" scheme="ghost" :aria-label="text.undo" @click="undo"><XIcon name="undo" class="size-4.5" /></XButton>
                        <XButton icon size="xs" severity="neutral" scheme="ghost" :aria-label="text.clear" @click="clear"><XIcon name="erase" class="size-4.5" /></XButton>
                    </div>
                </div>
                <div v-if="readonly && (signer || signedAt)" class="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-4 py-3 text-sm">
                    <XIcon tone name="verified" class="size-4.5 shrink-0 text-success-ink" aria-hidden="true" />
                    <span v-if="signer" class="me-auto min-w-0 wrap-break-word">{{ text.signedBy.replace('{name}', signer) }}</span>
                    <XDateTime v-if="signedAt" :value="signedAt" class="text-muted-foreground" />
                </div>
                <span role="status" class="sr-only">{{ status }}</span>
            </div>
            <input v-if="name" type="hidden" :name="name" :value="model ?? ''" />
        </template>
        <template v-if="editable && colors.length > 1" #message-aside>
            <div role="group" :aria-label="text.ink" class="ms-auto flex shrink-0 gap-1">
                <button
                    v-for="ink in colors"
                    :key="ink.value"
                    type="button"
                    :aria-label="ink.label"
                    :aria-pressed="color === ink.value"
                    :class="cn('flex size-7 items-center justify-center rounded-full', focusClass)"
                    @click="choose(ink.value)"
                >
                    <i :class="['size-4 rounded-full ring-2 ring-offset-2 ring-offset-white dark:hue-rotate-180 dark:invert dark:ring-offset-[#f0f0f0]', color === ink.value ? 'ring-[#0d0d0d]' : 'ring-transparent']" :style="{ backgroundColor: ink.value }" />
                </button>
            </div>
        </template>
    </XField>
</template>
