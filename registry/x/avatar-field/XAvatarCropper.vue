<script setup lang="ts">
import { ZoomIn, ZoomOut } from '@lucide/vue';
import { onBeforeUnmount, ref } from 'vue';
import { CircleStencil, Cropper, RectangleStencil } from 'vue-advanced-cropper';
import 'vue-advanced-cropper/dist/style.css';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';

const props = withDefaults(
    defineProps<{
        file: File;
        /** `circle` for a photo, `square` for a logo, `wide` for a cover. */
        shape?: 'circle' | 'square' | 'wide';
        /** The name of the saved file, without its extension. */
        fileName?: string;
    }>(),
    { shape: 'circle', fileName: 'avatar' },
);

// A cover is three times as wide as it is tall, and keeps more pixels across.
const aspect = props.shape === 'wide' ? 3 : 1;
const MAX_PIXELS = props.shape === 'wide' ? 1536 : 1024;
const MOVE_PIXELS = 20;
const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [-MOVE_PIXELS, 0],
    ArrowRight: [MOVE_PIXELS, 0],
    ArrowUp: [0, -MOVE_PIXELS],
    ArrowDown: [0, MOVE_PIXELS],
};

const cropper = ref<InstanceType<typeof Cropper>>();
const source = URL.createObjectURL(props.file);

onBeforeUnmount(() => URL.revokeObjectURL(source));

function move(event: KeyboardEvent): void {
    const step = ARROWS[event.key];

    if (step) {
        event.preventDefault();
        cropper.value?.move(...step);
    }
}

/** The cropped picture as a file, or undefined when the image could not be read. */
async function crop(): Promise<File | undefined> {
    const canvas = cropper.value?.getResult().canvas;
    const blob = canvas && (await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85)));

    // Safari cannot write WebP and returns PNG, so the name follows the real type.
    return blob ? new File([blob], `${props.fileName}.${blob.type.split('/')[1]}`, { type: blob.type }) : undefined;
}

defineExpose({ crop });
</script>

<template>
    <div class="flex flex-col gap-4">
        <div
            tabindex="0"
            role="group"
            :aria-label="`${shape === 'wide' ? 'Cover' : shape === 'square' ? 'Logo' : 'Photo'} position. Use the arrow keys to move it.`"
            :class="['overflow-hidden rounded-lg bg-muted', focusClass]"
            @keydown="move"
        >
            <Cropper
                ref="cropper"
                class="h-[min(50dvh,20rem)] w-full [&_.vue-advanced-cropper\_\_background]:bg-muted!"
                :src="source"
                :stencil-component="shape === 'circle' ? CircleStencil : RectangleStencil"
                :stencil-props="{ aspectRatio: aspect }"
                :canvas="{ maxWidth: MAX_PIXELS, maxHeight: MAX_PIXELS / aspect }"
            />
        </div>
        <div class="flex justify-center gap-2">
            <XButton icon size="sm" severity="neutral" scheme="outline" aria-label="Zoom out" @click="cropper?.zoom(1 / 1.15)"><ZoomOut class="size-4" :stroke-width="1.5" /></XButton>
            <XButton icon size="sm" severity="neutral" scheme="outline" aria-label="Zoom in" @click="cropper?.zoom(1.15)"><ZoomIn class="size-4" :stroke-width="1.5" /></XButton>
        </div>
    </div>
</template>
