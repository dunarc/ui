<script setup lang="ts">
import { FileText } from '@lucide/vue';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { drawPdfPage, openPdf } from './pdf';

const props = defineProps<{ url: string }>();

const canvas = ref<HTMLCanvasElement>();
const drawn = ref(false);
let observer: IntersectionObserver | undefined;

async function draw(): Promise<void> {
    try {
        const document = await openPdf(props.url);

        if (canvas.value) {
            await drawPdfPage(document, 1, canvas.value, { width: 320, height: 100_000 });
            drawn.value = true;
        }

        await document.loadingTask.destroy();
    } catch {
        // The file icon stays.
    }
}

// Only PDFs that scroll into view are downloaded.
onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
            observer?.disconnect();
            void draw();
        }
    });
    observer.observe(canvas.value!.parentElement!);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
    <FileText v-if="!drawn" class="size-8 text-muted-foreground" :stroke-width="1.5" />
    <canvas ref="canvas" class="absolute inset-x-0 top-0 h-auto! w-full!" :class="!drawn && 'invisible'" />
</template>
