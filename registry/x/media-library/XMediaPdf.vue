<script setup lang="ts">
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { drawPdfPage, openPdf } from '@/components/x/asset-gallery/pdf';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLoader } from '@/components/x/loaders';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = defineProps<{ url: string; labels: { page: string; previousPage: string; nextPage: string } }>();

const emit = defineEmits<{ failed: [] }>();

/** Thumbnails beyond this are left out, so a long PDF stays quick. */
const STRIP = 30;

const stage = ref<HTMLElement>();
const canvas = ref<HTMLCanvasElement>();
const thumbs = ref<HTMLCanvasElement[]>([]);
const pdf = shallowRef<PDFDocumentProxy>();
const page = ref(1);
let request = 0;

async function open(): Promise<void> {
    const current = ++request;

    void pdf.value?.loadingTask.destroy();
    pdf.value = undefined;
    page.value = 1;

    try {
        const opened = await openPdf(props.url);

        if (current !== request) {
            void opened.loadingTask.destroy();

            return;
        }

        pdf.value = opened;
        await nextTick();

        for (const [index, thumb] of thumbs.value.entries()) {
            if (current === request) {
                await drawPdfPage(opened, index + 1, thumb, { width: 64, height: 86 }).catch(() => {});
            }
        }
    } catch {
        if (current === request) {
            emit('failed');
        }
    }
}

function draw(): void {
    if (pdf.value && canvas.value && stage.value) {
        drawPdfPage(pdf.value, page.value, canvas.value, { width: stage.value.clientWidth - 32, height: stage.value.clientHeight - 32 }).catch(() => {});
    }
}

watch(() => props.url, open, { immediate: true });
watch([pdf, page], draw, { flush: 'post' });

let observer: ResizeObserver | undefined;

watch(stage, (element) => {
    observer?.disconnect();

    if (element) {
        observer = new ResizeObserver(draw);
        observer.observe(element);
    }
});

onBeforeUnmount(() => {
    request++;
    observer?.disconnect();
    void pdf.value?.loadingTask.destroy();
});
</script>

<template>
    <div class="x-media-pdf relative flex size-full min-h-0">
        <nav v-if="pdf && pdf.numPages > 1" :aria-label="labels.page" class="hidden w-24 shrink-0 flex-col gap-3 overflow-y-auto border-r border-border p-3 sm:flex">
            <button
                v-for="number in Math.min(pdf.numPages, STRIP)"
                :key="number"
                type="button"
                :aria-current="number === page ? 'page' : undefined"
                :class="cn('flex flex-col items-center gap-1 rounded-sm text-xs text-muted-foreground tabular-nums', focusClass)"
                @click="page = number"
            >
                <span :class="cn('flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-sm border bg-white', number === page ? 'border-2 border-foreground' : 'border-border')">
                    <canvas ref="thumbs" class="block" />
                </span>
                <span><span class="sr-only">{{ labels.page }} </span>{{ number }}</span>
            </button>
        </nav>
        <div ref="stage" class="relative flex min-w-0 flex-1 overflow-auto p-4">
            <XLoader v-if="!pdf" :label="labels.page" size="lg" class="m-auto" />
            <canvas v-show="pdf" ref="canvas" class="m-auto block shrink-0 bg-white" />
        </div>
        <!-- Phones have no room for the strip. -->
        <div v-if="pdf && pdf.numPages > 1" class="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-card px-1 text-sm tabular-nums sm:hidden">
            <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="labels.previousPage" :disabled="page <= 1" @click="page--"><XIcon name="chevronLeft" class="size-4" /></XButton>
            <span aria-live="polite"><span class="sr-only">{{ labels.page }} </span>{{ page }} / {{ pdf.numPages }}</span>
            <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="labels.nextPage" :disabled="page >= pdf.numPages" @click="page++"><XIcon name="chevronRight" class="size-4" /></XButton>
        </div>
    </div>
</template>
