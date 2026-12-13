<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { backdropClass } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import { XSlider } from '@/components/x/slider';
import { clampCrop, cropForRatio, drawFrame, isEdited, moveCrop, noEdit, outputSize, renderEdit, resizeCrop, turnedSize, type XCropHandle, type XImageEdit } from './edit';
import type { xMediaLabels } from './labels';
import { extensionOf } from './media';
import type { XMediaFile } from './types';
import XMediaChips from './XMediaChips.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        file: XMediaFile;
        labels: typeof xMediaLabels;
        /** Ratios for the crop chips. "free" lets the box take any shape. */
        ratios?: string[];
        /** Shows "Restore original". */
        canRestore?: boolean;
        /** Sends the edited picture. The dialog waits for it, and stays open if it fails. */
        save: (file: File) => Promise<void>;
        restore?: () => Promise<void>;
    }>(),
    { ratios: () => ['free', '1:1', '4:3', '16:9', '3:2'] },
);

const stage = ref<HTMLElement>();
const canvas = ref<HTMLCanvasElement>();
const image = ref<HTMLImageElement>();
const edit = ref<XImageEdit>(noEdit());
const ratio = ref('free');
const view = ref({ width: 0, height: 0 });
const busy = ref<'save' | 'restore' | null>(null);
const error = ref('');

const natural = computed(() => ({ width: image.value?.naturalWidth ?? 0, height: image.value?.naturalHeight ?? 0 }));
const frame = computed(() => turnedSize(natural.value.width, natural.value.height, edit.value.turns));
const ratioValue = (value: string) => (value === 'free' ? 0 : value.split(':').map(Number).reduce((width, height) => width / height));
const result = computed(() => outputSize(natural.value.width, natural.value.height, edit.value));
const ratioOptions = computed(() => props.ratios.map((value) => ({ value, label: props.labels.ratios[value] ?? value })));

/** Loads the picture so the canvas may read it back. A site that doesn't allow that can still be shown, but not saved. */
function load(): void {
    const next = new Image();

    next.crossOrigin = 'anonymous';
    next.onload = () => (image.value = next);
    next.onerror = () => {
        const plain = new Image();

        plain.onload = () => (image.value = plain);
        plain.src = props.file.url;
    };
    next.src = props.file.url;
}

watch(open, (isOpen) => {
    if (isOpen) {
        edit.value = noEdit();
        ratio.value = 'free';
        error.value = '';
        image.value = undefined;
        load();
    }
});

/** Fits the picture in the stage and draws it. */
function draw(): void {
    const element = stage.value;
    const target = canvas.value;

    if (!element || !target || !image.value || !frame.value.width) {
        return;
    }

    const scale = Math.min((element.clientWidth - 48) / frame.value.width, (element.clientHeight - 48) / frame.value.height, 1);
    const density = Math.min(window.devicePixelRatio || 1, 2);

    view.value = { width: Math.round(frame.value.width * scale), height: Math.round(frame.value.height * scale) };
    target.width = Math.round(view.value.width * density);
    target.height = Math.round(view.value.height * density);
    target.style.width = `${view.value.width}px`;
    target.style.height = `${view.value.height}px`;

    const context = target.getContext('2d');

    if (context) {
        context.clearRect(0, 0, target.width, target.height);
        drawFrame(context, image.value, natural.value, edit.value, scale * density);
    }
}

watch([image, () => edit.value.turns, () => edit.value.straighten, () => edit.value.flipX, () => edit.value.flipY], () => nextTick(draw), { flush: 'post' });

let observer: ResizeObserver | undefined;

watch(stage, (element) => {
    observer?.disconnect();

    if (element) {
        observer = new ResizeObserver(draw);
        observer.observe(element);
    }
});

onBeforeUnmount(() => observer?.disconnect());

function setRatio(value: unknown): void {
    ratio.value = String(value ?? 'free');
    edit.value.crop = cropForRatio(ratioValue(ratio.value), frame.value);
}

function turn(by: number): void {
    edit.value.turns = (edit.value.turns + by + 4) % 4;
    // The frame changed shape, so the crop starts again at the ratio.
    edit.value.crop = cropForRatio(ratioValue(ratio.value), frame.value);
}

// Dragging the box moves it. Dragging a corner resizes it.
let drag: { handle: XCropHandle | null; x: number; y: number; crop: XImageEdit['crop'] } | null = null;

function onPointerDown(event: PointerEvent, handle: XCropHandle | null): void {
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    drag = { handle, x: event.clientX, y: event.clientY, crop: { ...edit.value.crop } };
}

function onPointerMove(event: PointerEvent): void {
    if (!drag || !view.value.width) {
        return;
    }

    const dx = (event.clientX - drag.x) / view.value.width;
    const dy = (event.clientY - drag.y) / view.value.height;

    edit.value.crop = drag.handle
        ? resizeCrop(drag.crop, drag.handle, dx, dy, ratioValue(ratio.value), frame.value.width / frame.value.height)
        : moveCrop(drag.crop, dx, dy);
}

function onPointerUp(): void {
    drag = null;
}

/** Arrow keys move the box, Shift with an arrow resizes it from its lower right corner, and R rotates. */
function onKeydown(event: KeyboardEvent): void {
    const step = 0.01;
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = arrows[event.key];

    if (move) {
        event.preventDefault();
        edit.value.crop = event.shiftKey
            ? resizeCrop(edit.value.crop, 'se', move[0], move[1], ratioValue(ratio.value), frame.value.width / frame.value.height)
            : moveCrop(edit.value.crop, move[0], move[1]);
    } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        turn(event.shiftKey ? -1 : 1);
    }
}

const outputType = computed(() => (['image/jpeg', 'image/png', 'image/webp'].includes(props.file.mime ?? '') ? props.file.mime! : extensionOf(props.file.name) === 'png' ? 'image/png' : 'image/jpeg'));

async function saveEdit(): Promise<void> {
    if (!image.value) {
        return;
    }

    busy.value = 'save';
    error.value = '';

    try {
        const blob = await renderEdit(image.value, { ...edit.value, crop: clampCrop(edit.value.crop) }, outputType.value);

        await props.save(new File([blob], props.file.name, { type: outputType.value }));
        open.value = false;
    } catch (failure) {
        error.value = failure instanceof DOMException && failure.name === 'SecurityError' ? props.labels.editFailed : props.labels.failed;
    } finally {
        busy.value = null;
    }
}

async function restoreOriginal(): Promise<void> {
    busy.value = 'restore';
    error.value = '';

    try {
        await props.restore?.();
        open.value = false;
    } catch {
        error.value = props.labels.failed;
    } finally {
        busy.value = null;
    }
}

const handles: XCropHandle[] = ['nw', 'ne', 'sw', 'se'];
const handleClass: Record<XCropHandle, string> = {
    nw: '-top-2 -left-2 cursor-nwse-resize',
    ne: '-top-2 -right-2 cursor-nesw-resize',
    sw: '-bottom-2 -left-2 cursor-nesw-resize',
    se: '-right-2 -bottom-2 cursor-nwse-resize',
};
const percent = (value: number) => `${value * 100}%`;
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                :aria-describedby="undefined"
                class="x-media-edit fixed inset-0 z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none sm:inset-6 sm:rounded-card sm:border sm:border-border"
                @interact-outside.prevent
            >
                <header class="flex items-center gap-2 border-b border-border py-2.5 pr-2.5 pl-5">
                    <DialogTitle class="min-w-0 flex-1 truncate text-base font-semibold">{{ labels.editTitle(file.name) }}</DialogTitle>
                    <DialogClose as-child>
                        <XButton icon severity="neutral" scheme="ghost" :aria-label="labels.close" :disabled="busy !== null"><XIcon name="close" class="size-4" /></XButton>
                    </DialogClose>
                </header>

                <div class="flex min-h-0 flex-1 flex-col md:flex-row">
                    <div ref="stage" class="relative flex min-h-64 min-w-0 flex-1 items-center justify-center bg-neutral-800 select-none">
                        <div class="relative" :style="{ width: `${view.width}px`, height: `${view.height}px` }">
                            <canvas ref="canvas" class="block" />
                            <!-- The area outside the box is dimmed by its outline, clipped by this layer. -->
                            <div v-if="image" class="absolute inset-0 overflow-hidden">
                                <div
                                    role="group"
                                    tabindex="0"
                                    :aria-label="`${labels.cropArea}: ${result.width} × ${result.height}`"
                                    aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Shift+ArrowDown R"
                                    :class="cn('absolute cursor-move border-2 border-white outline-[100vmax] outline-black/55 outline-solid', focusClass)"
                                    :style="{ left: percent(edit.crop.x), top: percent(edit.crop.y), width: percent(edit.crop.width), height: percent(edit.crop.height) }"
                                    @pointerdown="onPointerDown($event, null)"
                                    @pointermove="onPointerMove"
                                    @pointerup="onPointerUp"
                                    @keydown="onKeydown"
                                >
                                    <i class="pointer-events-none absolute inset-y-0 left-1/3 border-l border-white/50" />
                                    <i class="pointer-events-none absolute inset-y-0 left-2/3 border-l border-white/50" />
                                    <i class="pointer-events-none absolute inset-x-0 top-1/3 border-t border-white/50" />
                                    <i class="pointer-events-none absolute inset-x-0 top-2/3 border-t border-white/50" />
                                </div>
                            </div>
                            <!-- Corners sit outside the clipped layer, so they show over the edge. -->
                            <div v-if="image" class="pointer-events-none absolute" :style="{ left: percent(edit.crop.x), top: percent(edit.crop.y), width: percent(edit.crop.width), height: percent(edit.crop.height) }">
                                <span
                                    v-for="handle in handles"
                                    :key="handle"
                                    aria-hidden="true"
                                    :class="cn('pointer-events-auto absolute size-4 touch-none rounded-[3px] bg-white', handleClass[handle])"
                                    @pointerdown="onPointerDown($event, handle)"
                                    @pointermove="onPointerMove"
                                    @pointerup="onPointerUp"
                                />
                            </div>
                        </div>
                    </div>

                    <aside class="flex flex-col gap-5 overflow-y-auto border-t border-border p-5 md:w-72 md:shrink-0 md:border-t-0 md:border-l">
                        <XMediaChips :model-value="[ratio]" :options="ratioOptions" :label="labels.crop" single @update:model-value="setRatio($event[0])" />
                        <div class="flex flex-col gap-2">
                            <span class="text-sm font-medium">{{ labels.rotateAndFlip }}</span>
                            <div class="flex gap-2">
                                <XButton icon severity="neutral" scheme="outline" :aria-label="labels.rotateLeft" @click="turn(-1)"><XIcon name="reset" class="size-4" /></XButton>
                                <XButton icon severity="neutral" scheme="outline" :aria-label="labels.rotateRight" @click="turn(1)"><XIcon name="rotate" class="size-4" /></XButton>
                                <XButton icon severity="neutral" scheme="outline" :aria-label="labels.flipHorizontal" :aria-pressed="edit.flipX" @click="edit.flipX = !edit.flipX"><XIcon name="flipHorizontal" class="size-4" /></XButton>
                                <XButton icon severity="neutral" scheme="outline" :aria-label="labels.flipVertical" :aria-pressed="edit.flipY" @click="edit.flipY = !edit.flipY"><XIcon name="flipVertical" class="size-4" /></XButton>
                            </div>
                        </div>
                        <XSlider v-model="edit.straighten" :min="-45" :max="45" :step="1" :label="labels.straighten" show-value :format="(value: number) => `${value}°`" />
                        <div class="flex flex-col gap-0.5 text-sm">
                            <span class="font-medium">{{ labels.newSize }}</span>
                            <span class="tabular-nums">{{ result.width }} × {{ result.height }}</span>
                            <span class="text-xs text-muted-foreground tabular-nums">{{ labels.from(`${natural.width} × ${natural.height}`) }}</span>
                        </div>
                        <p v-if="error" role="alert" class="text-sm text-destructive-ink">{{ error }}</p>
                    </aside>
                </div>

                <footer class="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3.5">
                    <XButton v-if="canRestore && restore" severity="neutral" scheme="ghost" class="mr-auto" :loading="busy === 'restore'" :disabled="busy === 'save'" @click="restoreOriginal">{{ labels.restore }}</XButton>
                    <span v-else class="mr-auto" />
                    <DialogClose as-child><XButton severity="secondary" :disabled="busy !== null">{{ labels.cancel }}</XButton></DialogClose>
                    <XButton :loading="busy === 'save'" :disabled="!image || !isEdited(edit) || busy === 'restore'" @click="saveEdit">{{ labels.save }}</XButton>
                </footer>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
