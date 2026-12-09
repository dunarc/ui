<script setup lang="ts">
import { Check, Circle, MoveUpRight, PenLine, Redo2, RotateCcw, Square, Type, Undo2, X } from '@lucide/vue';
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useTemplateRef, watch } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { xConfig } from '@/components/x/config';
import { backdropClass } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import { drawMarks, fontSizeFor, lineWidthFor, markedFile, outlineFor } from './draw';
import type { XMark, XMarkColor, XMarkPoint, XMarkTool } from './types';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        /** The picture: a File the person picked, or the address of one. */
        image?: File | Blob | string;
        /** Its name, shown under the title and given to the saved file. Taken from a File when left out. */
        name?: string;
        /** Marks to start from, such as the ones `@done` gave last time, so they can still be changed. */
        marks?: XMark[];
        title?: string;
        /** Only shows the picture, without the drawing tools. For pictures that were already sent. */
        readonly?: boolean;
        /** How wide the window can grow on larger screens. On phones it always fills the screen. */
        size?: 'md' | 'lg' | 'xl' | 'full';
        colors?: XMarkColor[];
        class?: HTMLAttributes['class'];
    }>(),
    {
        title: 'Mark up the picture',
        size: 'lg',
        marks: () => [],
        colors: () => [
            { value: '#ef4444', label: 'Red' },
            { value: '#facc15', label: 'Yellow' },
            { value: '#3b82f6', label: 'Blue' },
            { value: '#ffffff', label: 'White' },
            { value: '#0d0d0d', label: 'Black' },
        ],
        ...xConfig.components.imageMarkup,
    },
);

const emit = defineEmits<{
    /** The picture with the marks drawn in, and the marks, to open them again later. */
    done: [file: File, marks: XMark[]];
}>();

const tools: { value: XMarkTool; label: string; icon: Component }[] = [
    { value: 'pen', label: 'Pen', icon: PenLine },
    { value: 'arrow', label: 'Arrow', icon: MoveUpRight },
    { value: 'box', label: 'Box', icon: Square },
    { value: 'circle', label: 'Circle', icon: Circle },
    { value: 'text', label: 'Text', icon: Type },
];

// The window's widest size, and how tall the picture may be inside it, so a wider window shows a bigger picture.
const sizes = {
    md: { window: 'sm:max-w-2xl', picture: 'sm:max-h-[min(56dvh,32rem)]' },
    lg: { window: 'sm:max-w-4xl', picture: 'sm:max-h-[min(62dvh,40rem)]' },
    xl: { window: 'sm:max-w-6xl', picture: 'sm:max-h-[calc(100dvh-16.5rem)]' },
    full: { window: 'sm:h-[calc(100dvh-2rem)] sm:max-w-none', picture: 'sm:max-h-[calc(100dvh-16.5rem)]' },
};

const picture = useTemplateRef<HTMLImageElement>('picture');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const toolButtons = useTemplateRef<HTMLButtonElement[]>('toolButtons');
const textField = useTemplateRef<HTMLInputElement>('textField');

const tool = ref<XMarkTool>('pen');
const color = ref(props.colors[0]?.value ?? '#ef4444');
const drawn = shallowRef<XMark[]>([]);
const past = shallowRef<XMark[][]>([]);
const future = shallowRef<XMark[][]>([]);
const natural = ref({ width: 0, height: 0 });
const failed = ref(false);
const saving = ref(false);
const typing = ref<{ at: XMarkPoint; text: string; scale: number }>();
let draft: XMark | undefined;

// A File is shown from memory, and the memory is let go when the picture changes or the window closes.
const source = shallowRef<string>();

watch(
    () => [props.image, open.value] as const,
    ([image, isOpen], _, onCleanup) => {
        if (!isOpen || !image) {
            return;
        }

        const url = typeof image === 'string' ? image : URL.createObjectURL(image);

        source.value = url;
        failed.value = false;
        onCleanup(() => typeof image !== 'string' && URL.revokeObjectURL(url));
    },
    { immediate: true },
);

watch(open, (isOpen) => {
    if (isOpen) {
        drawn.value = [...props.marks];
        past.value = [];
        future.value = [];
        typing.value = undefined;
        tool.value = 'pen';
    }
});

const fileName = computed(() => props.name ?? (props.image instanceof File ? props.image.name : typeof props.image === 'string' ? decodeURIComponent(props.image.split(/[?#]/)[0]!.split('/').pop() || 'Picture') : 'Picture'));
// A picture from another site can only be saved with its marks if that site allows it.
const crossOrigin = computed(() => (typeof props.image === 'string' && /^https?:/.test(props.image) && !props.readonly ? 'anonymous' : undefined));

function fontFamily(): string {
    return canvas.value ? getComputedStyle(canvas.value).fontFamily : 'sans-serif';
}

function redraw(): void {
    const element = canvas.value;
    const context = element?.getContext('2d');

    if (!element || !context) {
        return;
    }

    context.clearRect(0, 0, element.width, element.height);
    drawMarks(context, draft ? [...drawn.value, draft] : drawn.value, element.width, element.height, fontFamily());
}

watch(drawn, () => nextTick(redraw));

function onLoad(): void {
    const image = picture.value!;

    natural.value = { width: image.naturalWidth, height: image.naturalHeight };
    void nextTick(redraw);
}

function change(next: XMark[]): void {
    past.value = [...past.value, drawn.value];
    future.value = [];
    drawn.value = next;
}

function undo(): void {
    const previous = past.value.at(-1);

    if (previous) {
        future.value = [drawn.value, ...future.value];
        past.value = past.value.slice(0, -1);
        drawn.value = previous;
    }
}

function redo(): void {
    const [next, ...rest] = future.value;

    if (next) {
        past.value = [...past.value, drawn.value];
        future.value = rest;
        drawn.value = next;
    }
}

function pointOf(event: PointerEvent): XMarkPoint {
    const box = canvas.value!.getBoundingClientRect();

    return [((event.clientX - box.left) * natural.value.width) / box.width, ((event.clientY - box.top) * natural.value.height) / box.height];
}

function commitText(): void {
    const text = typing.value?.text.trim();

    if (typing.value && text) {
        change([...drawn.value, { type: 'text', color: color.value, at: typing.value.at, text }]);
    }

    typing.value = undefined;
}

function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) {
        return;
    }

    const point = pointOf(event);

    if (tool.value === 'text') {
        // Clicking away from a note keeps it; the click after that starts the next one.
        if (typing.value) {
            commitText();

            return;
        }

        event.preventDefault();
        typing.value = { at: point, text: '', scale: canvas.value!.getBoundingClientRect().width / natural.value.width };
        void nextTick(() => textField.value?.focus());

        return;
    }

    canvas.value!.setPointerCapture(event.pointerId);
    draft = tool.value === 'pen' ? { type: 'pen', color: color.value, points: [point] } : { type: tool.value, color: color.value, from: point, to: point };
}

function onPointerMove(event: PointerEvent): void {
    if (!draft) {
        return;
    }

    const point = pointOf(event);

    if (draft.type === 'pen') {
        const last = draft.points.at(-1)!;

        if (Math.hypot(point[0] - last[0], point[1] - last[1]) < lineWidthFor(natural.value.width, natural.value.height) / 2) {
            return;
        }

        draft.points.push(point);
    } else if (draft.type !== 'text') {
        draft.to = point;
    }

    redraw();
}

function onPointerUp(): void {
    const mark = draft;
    const line = lineWidthFor(natural.value.width, natural.value.height);

    draft = undefined;

    // A tap with a shape tool is a slip, not a mark.
    if (mark && (mark.type === 'pen' || (mark.type !== 'text' && Math.hypot(mark.to[0] - mark.from[0], mark.to[1] - mark.from[1]) > line * 3))) {
        change([...drawn.value, mark]);
    } else {
        redraw();
    }
}

function onTextKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        commitText();
    }
}

/** Escape while writing a note drops the note, instead of closing the window. */
function onEscape(event: KeyboardEvent): void {
    if (typing.value) {
        event.preventDefault();
        typing.value = undefined;
    }
}

function onKeydown(event: KeyboardEvent): void {
    if (props.readonly || event.target === textField.value || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') {
        return;
    }

    event.preventDefault();

    if (event.shiftKey) {
        redo();
    } else {
        undo();
    }
}

function onOpenFocus(event: Event): void {
    if (!props.readonly) {
        event.preventDefault();
        toolButtons.value?.[0]?.focus();
    }
}

async function done(): Promise<void> {
    commitText();

    if (!picture.value || !drawn.value.length) {
        // Nothing drawn: the picture stays as it was.
        if (props.image instanceof File) {
            emit('done', props.image, []);
        }

        open.value = false;

        return;
    }

    saving.value = true;

    try {
        const type = props.image instanceof Blob ? props.image.type : '';
        emit('done', await markedFile(picture.value, drawn.value, fileName.value, type, fontFamily()), drawn.value);
        open.value = false;
    } catch {
        failed.value = true;
    } finally {
        saving.value = false;
    }
}

onBeforeUnmount(() => (draft = undefined));
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                :aria-describedby="undefined"
                :class="
                    cn(
                        'x-image-markup fixed z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in motion-reduce:animate-none',
                        'max-sm:inset-0 sm:top-1/2 sm:left-1/2 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:-translate-1/2 sm:rounded-card sm:border sm:border-border',
                        sizes[size].window,
                        props.class,
                    )
                "
                @open-auto-focus="onOpenFocus"
                @escape-key-down="onEscape"
                @keydown="onKeydown"
            >
                <div class="flex items-center gap-3 border-b border-border py-3 ps-4 pe-3 sm:ps-5">
                    <DialogClose v-if="!readonly" as-child>
                        <XButton size="sm" severity="neutral" scheme="ghost" class="sm:hidden">Cancel</XButton>
                    </DialogClose>
                    <div class="flex min-w-0 flex-1 flex-col max-sm:items-center">
                        <DialogTitle class="truncate text-[0.9375rem] font-semibold">{{ readonly ? fileName : title }}</DialogTitle>
                        <span v-if="!readonly" class="truncate text-xs text-muted-foreground max-sm:hidden">{{ fileName }}</span>
                    </div>
                    <XButton v-if="!readonly" size="sm" class="sm:hidden" :loading="saving" @click="done">Done</XButton>
                    <DialogClose as-child>
                        <XButton icon severity="neutral" scheme="ghost" aria-label="Close" :class="['size-9', !readonly && 'max-sm:hidden']"><X class="size-4.5" :stroke-width="1.5" /></XButton>
                    </DialogClose>
                </div>

                <div class="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-muted p-3 sm:p-5">
                    <div class="relative max-w-full">
                        <img
                            v-if="source"
                            ref="picture"
                            :src="source"
                            :crossorigin="crossOrigin"
                            alt=""
                            draggable="false"
                            :class="['block max-h-[calc(100dvh-15rem)] max-w-full rounded-lg select-none', sizes[size].picture]"
                            @load="onLoad"
                            @error="failed = true"
                        />
                        <canvas
                            v-if="!readonly"
                            ref="canvas"
                            :width="natural.width"
                            :height="natural.height"
                            aria-hidden="true"
                            :class="['absolute inset-0 size-full touch-none', tool === 'text' ? 'cursor-text' : 'cursor-crosshair']"
                            @pointerdown="onPointerDown"
                            @pointermove="onPointerMove"
                            @pointerup="onPointerUp"
                            @pointercancel="onPointerUp"
                        />
                        <input
                            v-if="typing"
                            ref="textField"
                            v-model="typing.text"
                            aria-label="Note on the picture"
                            class="absolute min-w-24 rounded-sm border border-dashed border-current bg-transparent px-0.5 font-semibold outline-none"
                            :style="{
                                left: `${(typing.at[0] / natural.width) * 100}%`,
                                top: `${(typing.at[1] / natural.height) * 100}%`,
                                fontSize: `${fontSizeFor(natural.width, natural.height) * typing.scale}px`,
                                color,
                                textShadow: `0 0 3px ${outlineFor(color)}, 0 0 3px ${outlineFor(color)}`,
                                width: `${Math.max(6, typing.text.length + 2)}ch`,
                            }"
                            @keydown="onTextKey"
                            @blur="commitText"
                        />
                    </div>
                </div>

                <p v-if="failed" role="alert" class="border-t border-border px-5 py-3 text-sm text-destructive-ink">
                    {{ natural.width ? 'The picture could not be saved with its marks.' : 'The picture could not be opened.' }}
                </p>

                <template v-if="!readonly">
                    <div class="flex justify-center pt-2 sm:hidden">
                        <XButton size="sm" severity="neutral" scheme="ghost" :disabled="!drawn.length" @click="change([])"><RotateCcw class="size-4" :stroke-width="1.5" />Start again</XButton>
                    </div>
                    <div class="flex flex-wrap items-center gap-x-1.5 gap-y-3 px-4 pt-3 pb-5 sm:border-t sm:border-border sm:px-3.5 sm:py-2.5">
                        <div role="group" aria-label="Tool" class="flex flex-1 justify-between gap-1.5 sm:flex-none sm:justify-start max-sm:order-2">
                            <button
                                v-for="option in tools"
                                ref="toolButtons"
                                :key="option.value"
                                type="button"
                                :aria-label="option.label"
                                :aria-pressed="tool === option.value"
                                :class="cn('flex size-10 items-center justify-center rounded-[0.625rem] transition-colors hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background', focusClass)"
                                @click="tool = option.value"
                            >
                                <component :is="option.icon" class="size-4.5" :stroke-width="1.5" />
                            </button>
                        </div>
                        <span class="mx-2 h-6 w-px bg-border max-sm:hidden" />
                        <div role="group" aria-label="Colour" class="flex items-center gap-3 max-sm:order-1 max-sm:w-full max-sm:justify-center">
                            <button
                                v-for="option in colors"
                                :key="option.value"
                                type="button"
                                :aria-label="option.label"
                                :aria-pressed="color === option.value"
                                :class="cn('size-6 rounded-full ring-1 ring-border-strong ring-inset aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground', focusClass)"
                                :style="{ background: option.value }"
                                @click="color = option.value"
                            />
                        </div>
                        <span class="flex-1 max-sm:hidden" />
                        <div class="flex gap-1.5 max-sm:order-3 max-sm:ms-1.5 max-sm:border-s max-sm:border-border max-sm:ps-1.5">
                            <XButton icon severity="neutral" scheme="ghost" aria-label="Undo" class="size-10" :disabled="!past.length" @click="undo"><Undo2 class="size-4.5" :stroke-width="1.5" /></XButton>
                            <XButton icon severity="neutral" scheme="ghost" aria-label="Redo" class="size-10" :disabled="!future.length" @click="redo"><Redo2 class="size-4.5" :stroke-width="1.5" /></XButton>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 border-t border-border px-5 py-3.5 max-sm:hidden">
                        <XButton size="sm" severity="neutral" scheme="ghost" :disabled="!drawn.length" @click="change([])"><RotateCcw class="size-4" :stroke-width="1.5" />Start again</XButton>
                        <span class="flex-1" />
                        <DialogClose as-child>
                            <XButton size="sm" severity="secondary" scheme="outline">Cancel</XButton>
                        </DialogClose>
                        <XButton size="sm" :loading="saving" @click="done"><Check class="size-4" :stroke-width="1.5" />Done</XButton>
                    </div>
                </template>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
