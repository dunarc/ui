<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useId } from 'vue';
import { CircleStencil, Cropper, Preview, RectangleStencil, type CropperResult } from 'vue-advanced-cropper';
import 'vue-advanced-cropper/dist/style.css';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XSlider } from '@/components/x/slider';

/* The studio crop style: a fixed circle or square to drag the picture under, the picture at the sizes it shows, a zoom slider and a quarter turn. */
const props = withDefaults(
    defineProps<{
        file: File;
        /** `circle` for a photo, `square` for a logo. */
        shape?: 'circle' | 'square';
        /** The name of the saved file, without its extension. */
        fileName?: string;
        /** The smallest crop, in pixels of the picture. Zooming in stops there. */
        minPixels?: number;
    }>(),
    { shape: 'circle', fileName: 'avatar', minPixels: 0 },
);

const MAX_PIXELS = 1024;
const MAX_ZOOM = 4;
const MOVE_PIXELS = 20;
const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [-MOVE_PIXELS, 0],
    ArrowRight: [MOVE_PIXELS, 0],
    ArrowUp: [0, -MOVE_PIXELS],
    ArrowDown: [0, MOVE_PIXELS],
};

const cropper = ref<InstanceType<typeof Cropper>>();
const source = URL.createObjectURL(props.file);
const result = shallowRef<Pick<CropperResult, 'coordinates' | 'image'>>();
const zoomId = useId();

onBeforeUnmount(() => URL.revokeObjectURL(source));

/** The crop's width when the picture first fills the frame, which is zoom 1. */
const fullWidth = ref(0);
const zoom = ref(1);
/** Zooming stops at four times, or earlier when the crop would be smaller than `minPixels`. */
const maxZoom = computed(() => (fullWidth.value && props.minPixels ? Math.max(1, Math.min(MAX_ZOOM, fullWidth.value / props.minPixels)) : MAX_ZOOM));

function onChange(change: CropperResult): void {
    result.value = { coordinates: change.coordinates, image: change.image };
    fullWidth.value ||= change.coordinates.width;
    zoom.value = Math.min(MAX_ZOOM, Math.max(1, fullWidth.value / change.coordinates.width));
}

function zoomTo(next: number): void {
    const target = Math.min(maxZoom.value, Math.max(1, next));

    cropper.value?.zoom(target / zoom.value);
}

const zoomModel = computed({ get: () => zoom.value, set: zoomTo });

function move(event: KeyboardEvent): void {
    const step = ARROWS[event.key];

    if (step) {
        event.preventDefault();
        cropper.value?.move(...step);
    }
}

/** The fixed frame fills 81% of the area around it, so the picture shows past its edges. */
const stencilSize = ({ boundaries }: { boundaries: { width: number; height: number } }) => ({ width: boundaries.width * 0.8125, height: boundaries.height * 0.8125 });

/** The cropped picture as a file, or undefined when the image could not be read. */
async function crop(): Promise<File | undefined> {
    const canvas = cropper.value?.getResult().canvas;
    const blob = canvas && (await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85)));

    // Safari cannot write WebP and returns PNG, so the name follows the real type.
    return blob ? new File([blob], `${props.fileName}.${blob.type.split('/')[1]}`, { type: blob.type }) : undefined;
}

defineExpose({ crop });

const thing = props.shape === 'square' ? 'Logo' : 'Photo';
const previews = [
    { size: 76, label: 'Profile' },
    { size: 36, label: 'Menu' },
    { size: 24, label: 'Lists' },
];
const round = props.shape === 'circle' ? 'rounded-full' : 'rounded-[22%]';
const smallIcon = { icon: true, size: 'sm', severity: 'neutral', scheme: 'ghost' } as const;
</script>

<template>
    <div class="flex flex-col gap-5.5 sm:flex-row sm:items-stretch">
        <div
            tabindex="0"
            role="group"
            :aria-label="`${thing} position. Use the arrow keys to move it.`"
            :class="cn('x-avatar-studio relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl bg-neutral-900 sm:size-80', shape === 'square' && 'x-avatar-studio-square', focusClass)"
            @keydown="move"
        >
            <Cropper
                ref="cropper"
                class="size-full"
                :src="source"
                :stencil-component="shape === 'circle' ? CircleStencil : RectangleStencil"
                :stencil-props="{ handlers: {}, lines: {}, movable: false, resizable: false, aspectRatio: 1 }"
                :stencil-size="stencilSize"
                :min-width="minPixels || undefined"
                :min-height="minPixels || undefined"
                image-restriction="stencil"
                :resize-image="{ adjustStencil: false }"
                :canvas="{ maxWidth: MAX_PIXELS, maxHeight: MAX_PIXELS }"
                @change="onChange"
            />
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-4.5">
            <span class="text-sm font-medium">How it looks</span>
            <div class="flex items-end gap-4">
                <Preview
                    v-for="preview in previews"
                    :key="preview.size"
                    :width="preview.size"
                    :height="preview.size"
                    :image="result?.image"
                    :coordinates="result?.coordinates"
                    :class="cn('shrink-0 overflow-hidden bg-muted', round)"
                    role="img"
                    :aria-label="`${preview.label} size, ${preview.size} pixels`"
                />
            </div>
            <p class="text-sm text-muted-foreground">Drag the picture to move it. Arrow keys move it too.</p>

            <div class="mt-auto flex flex-col gap-2.5">
                <span :id="zoomId" class="text-sm font-medium">Zoom</span>
                <div class="flex items-center gap-2.5 text-muted-foreground">
                    <XButton v-bind="smallIcon" aria-label="Zoom out" @click="zoomTo(zoom - 0.25)"><XIcon name="minus" class="size-4" /></XButton>
                    <div class="min-w-0 flex-1">
                        <XSlider v-model="zoomModel" :min="1" :max="maxZoom" :step="0.01" :show-value="false" :format="(value: number) => `${Math.round(value * 100)}%`" :aria-labelledby="zoomId" />
                    </div>
                    <XButton v-bind="smallIcon" aria-label="Zoom in" @click="zoomTo(zoom + 0.25)"><XIcon name="plus" class="size-4" /></XButton>
                </div>
            </div>
            <XButton severity="neutral" scheme="outline" class="self-start" @click="cropper?.rotate(90)"><XIcon name="rotate" class="size-4" />Turn a quarter</XButton>
        </div>
    </div>
</template>

<style scoped>
/* A white ring and a grid of thirds over the frame, and the picture outside it darkened. */
.x-avatar-studio :deep(.vue-advanced-cropper__background),
.x-avatar-studio :deep(.vue-advanced-cropper__foreground) {
    background: #171717;
}

.x-avatar-studio :deep(.vue-circle-stencil__preview),
.x-avatar-studio :deep(.vue-rectangle-stencil__preview) {
    outline: 2px solid rgb(255 255 255 / 0.9);
}

.x-avatar-studio-square :deep(.vue-rectangle-stencil__preview) {
    border-radius: 22%;
}

.x-avatar-studio :deep(.vue-circle-stencil__preview::after),
.x-avatar-studio :deep(.vue-rectangle-stencil__preview::after) {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background-image:
        linear-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1px),
        linear-gradient(90deg, rgb(255 255 255 / 0.35) 1px, transparent 1px);
    background-size: 33.333% 33.333%;
    background-position: -1px -1px;
}
</style>
