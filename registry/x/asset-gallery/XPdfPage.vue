<script setup lang="ts">
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { XLoader } from '@/components/x/loaders';
import { drawPdfPage, openPdf } from './pdf';

const props = defineProps<{ url: string; page: number; /** Size the page must fit. */ width: number; height: number }>();

const emit = defineEmits<{ loaded: [pages: number]; failed: [] }>();

const canvas = ref<HTMLCanvasElement>();
const document = shallowRef<PDFDocumentProxy>();
let request = 0;

async function open(): Promise<void> {
    const current = ++request;

    void document.value?.loadingTask.destroy();
    document.value = undefined;

    try {
        const opened = await openPdf(props.url);

        if (current === request) {
            document.value = opened;
            emit('loaded', opened.numPages);
        } else {
            void opened.loadingTask.destroy();
        }
    } catch {
        if (current === request) {
            emit('failed');
        }
    }
}

watch(() => props.url, open, { immediate: true });
watch(
    [document, () => props.page, () => props.width, () => props.height],
    () => {
        if (document.value && canvas.value && props.width > 0) {
            // Closing the viewer stops a page that is still being drawn.
            drawPdfPage(document.value, props.page, canvas.value, props).catch(() => {});
        }
    },
    { flush: 'post' },
);

onBeforeUnmount(() => {
    request++;
    void document.value?.loadingTask.destroy();
});
</script>

<template>
    <XLoader v-if="!document" label="Loading" size="lg" class="m-auto" />
    <canvas v-show="document" ref="canvas" class="m-auto block shrink-0 bg-white" />
</template>
