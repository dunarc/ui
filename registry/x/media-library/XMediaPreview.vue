<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { XAudioPlayer } from '@/components/x/audio-player';
import { XButton } from '@/components/x/button';
import type { xMediaLabels } from './labels';
import { describeMedia, mediaKind } from './media';
import type { XMediaFile } from './types';
import XMediaPdf from './XMediaPdf.vue';
import XMediaThumb from './XMediaThumb.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

/** The file at its largest: a picture, a player, the pages of a PDF, or a download for the rest. */
const props = defineProps<{ file: XMediaFile; labels: typeof xMediaLabels }>();

const failed = ref(false);
const kind = computed(() => (failed.value ? 'file' : mediaKind(props.file)));

watch(() => props.file.url, () => (failed.value = false));
</script>

<template>
    <div class="x-media-preview flex size-full min-h-0 flex-col">
        <div class="flex min-h-0 flex-1 items-center justify-center" :class="kind === 'pdf' ? '' : 'p-4 sm:p-7'">
            <img v-if="kind === 'image'" :key="file.url" :src="file.url" :alt="file.alt || file.name" class="max-h-full max-w-full rounded-sm object-contain" @error="failed = true" />
            <video v-else-if="kind === 'video'" :key="file.url" :src="file.url" :poster="file.thumbUrl ?? undefined" controls playsinline preload="metadata" class="max-h-full w-full rounded-sm bg-black" @error="failed = true" />
            <XAudioPlayer v-else-if="kind === 'audio'" :src="file.url" :title="file.title || file.name" :length="file.duration" :download="false" :labels="{ play: labels.play, pause: labels.pause }" class="max-w-xl border-0 bg-transparent p-0" />
            <XMediaPdf v-else-if="kind === 'pdf'" :url="file.url" :labels="labels" @failed="failed = true" />
            <div v-else class="flex flex-col items-center gap-3 text-center">
                <span class="block h-32 w-28"><XMediaThumb :file="file" class="bg-transparent" /></span>
                <span class="text-sm font-medium">{{ describeMedia(file, labels.kinds) }}</span>
                <span class="text-sm text-muted-foreground">{{ labels.noPreview }}</span>
                <XButton as-child size="sm" severity="neutral" scheme="outline">
                    <a :href="file.url" :download="file.name"><XIcon name="download" class="size-4" />{{ labels.downloadToOpen }}</a>
                </XButton>
            </div>
        </div>
        <p v-if="kind === 'video' || kind === 'audio'" class="px-4 pb-3 text-xs text-muted-foreground sm:px-7">{{ describeMedia(file, labels.kinds) }}</p>
    </div>
</template>
