<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
import { backdropClass } from '@/components/x/lib/overlay';
import { assetKind, type XAsset } from './assets';
import XPdfPage from './XPdfPage.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const open = defineModel<boolean>('open', { default: false });
const index = defineModel<number>('index', { default: 0 });

const props = defineProps<{ items: XAsset[] }>();

const ZOOMS = [1, 1.5, 2, 3];
const PADDING = 32;

const stage = ref<HTMLElement>();
const size = ref({ width: 0, height: 0 });
const zoom = ref(0);
const page = ref(1);
const pages = ref(0);
const failed = ref(false);

const item = computed(() => props.items[index.value]);
const kind = computed(() => (item.value && !failed.value ? assetKind(item.value) : 'file'));
const box = computed(() => ({ width: size.value.width * ZOOMS[zoom.value]!, height: size.value.height * ZOOMS[zoom.value]! }));

function step(by: number): void {
    index.value = (index.value + by + props.items.length) % props.items.length;
}

function onKeydown(event: KeyboardEvent): void {
    // Zoomed in, the arrow keys scroll the picture instead.
    if (zoom.value === 0 && props.items.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
    }
}

let observer: ResizeObserver | undefined;

watch(stage, (element) => {
    observer?.disconnect();

    if (element) {
        observer = new ResizeObserver(() => (size.value = { width: element.clientWidth - PADDING, height: element.clientHeight - PADDING }));
        observer.observe(element);
    }
});
watch([() => item.value?.id, open], () => {
    zoom.value = 0;
    page.value = 1;
    pages.value = 0;
    failed.value = false;
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                v-if="item"
                :aria-describedby="undefined"
                class="x-asset-viewer fixed inset-2 z-50 flex flex-col overflow-hidden rounded-card border border-border bg-card text-card-foreground outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none sm:inset-6"
                @keydown="onKeydown"
            >
                <div class="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                    <div class="min-w-0 flex-1 basis-40">
                        <DialogTitle class="truncate text-sm font-semibold" :title="item.name">{{ item.name }}</DialogTitle>
                        <p class="text-xs text-muted-foreground tabular-nums">{{ [items.length > 1 && `${index + 1} of ${items.length}`, item.size].filter(Boolean).join(' · ') }}</p>
                    </div>
                    <div v-if="kind === 'pdf' && pages > 1" class="flex items-center gap-1 text-sm tabular-nums">
                        <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Previous page" :disabled="page <= 1" @click="page--"><XIcon name="chevronLeft" class="size-4" /></XButton>
                        <span aria-live="polite"><span class="sr-only">Page </span>{{ page }} / {{ pages }}</span>
                        <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Next page" :disabled="page >= pages" @click="page++"><XIcon name="chevronRight" class="size-4" /></XButton>
                    </div>
                    <template v-if="kind !== 'file'">
                        <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Zoom out" :disabled="zoom === 0" @click="zoom--"><XIcon name="zoomOut" class="size-4" /></XButton>
                        <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Zoom in" :disabled="zoom === ZOOMS.length - 1" @click="zoom++"><XIcon name="zoomIn" class="size-4" /></XButton>
                    </template>
                    <XButton v-if="item.downloadUrl" as-child icon size="sm" severity="neutral" scheme="ghost" aria-label="Download"><a :href="item.downloadUrl" download><XIcon name="download" class="size-4" /></a></XButton>
                    <DialogClose as-child><XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Close"><XIcon name="close" class="size-4" /></XButton></DialogClose>
                </div>
                <div class="relative min-h-0 flex-1 bg-muted">
                    <div ref="stage" tabindex="0" role="group" aria-label="Preview" class="flex size-full overflow-auto rounded-b-card p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                        <img v-if="kind === 'image'" :key="item.id" :src="item.url" :alt="item.name" class="m-auto block max-w-none shrink-0 object-contain" :style="{ width: `${box.width}px`, height: `${box.height}px` }" @error="failed = true" />
                        <XPdfPage v-else-if="kind === 'pdf'" :url="item.url" :page="page" v-bind="box" @loaded="pages = $event" @failed="failed = true" />
                        <XEmptyState v-else variant="fill" :icon="xIcons.fileText" title="No preview for this file" :description="item.downloadUrl ? 'Download it to open it.' : undefined" />
                    </div>
                    <template v-if="items.length > 1">
                        <XButton icon severity="secondary" class="absolute top-1/2 left-3 -translate-y-1/2" aria-label="Previous file" @click="step(-1)"><XIcon name="chevronLeft" class="size-5" /></XButton>
                        <XButton icon severity="secondary" class="absolute top-1/2 right-3 -translate-y-1/2" aria-label="Next file" @click="step(1)"><XIcon name="chevronRight" class="size-5" /></XButton>
                    </template>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
