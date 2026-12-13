<script setup lang="ts">
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';
import { XProgress } from '@/components/x/progress';
import type { xMediaLabels } from './labels';
import type { XMediaUpload } from './types';
import XMediaThumb from './XMediaThumb.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

/** Follows every upload from a corner of the screen, even when the page scrolls away from the tiles. */
const props = defineProps<{ uploads: XMediaUpload[]; labels: typeof xMediaLabels }>();

const emit = defineEmits<{ retry: [key: string]; dismiss: [key: string]; clear: [] }>();

const collapsed = ref(false);

const active = computed(() => props.uploads.filter((upload) => upload.status !== 'done' && upload.status !== 'failed').length);
const failed = computed(() => props.uploads.filter((upload) => upload.status === 'failed').length);
const done = computed(() => props.uploads.filter((upload) => upload.status === 'done').length);
const title = computed(() => (active.value ? props.labels.uploading(active.value) : done.value ? props.labels.uploaded(done.value) : props.labels.uploadsFailed(failed.value)));

const statusText = (upload: XMediaUpload) =>
    ({ queued: props.labels.waiting, uploading: `${upload.progress}%`, processing: props.labels.processing, done: props.labels.saved, failed: upload.error ?? props.labels.failed })[upload.status];
</script>

<template>
    <section
        v-if="uploads.length"
        :aria-label="title"
        :class="cn('x-upload-dock fixed right-4 bottom-4 z-40 flex w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-card border border-border bg-popover text-popover-foreground shadow-menu')"
    >
        <header class="flex items-center gap-2 py-2 pr-2 pl-4" :class="!collapsed && 'border-b border-border'">
            <h2 class="flex-1 text-sm font-semibold" aria-live="polite">{{ title }}</h2>
            <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="collapsed ? labels.expand : labels.collapse" :aria-expanded="!collapsed" @click="collapsed = !collapsed">
                <XIcon name="chevronDown" :class="cn('size-4 transition-transform', collapsed && 'rotate-180')" />
            </XButton>
            <XButton v-if="!active" icon size="sm" severity="neutral" scheme="ghost" :aria-label="labels.close" @click="emit('clear')"><XIcon name="close" class="size-4" /></XButton>
        </header>
        <ul v-show="!collapsed" class="flex max-h-72 flex-col overflow-y-auto py-1">
            <li v-for="upload in uploads" :key="upload.key" class="flex items-center gap-3 px-4 py-2">
                <span v-if="upload.status === 'failed'" class="flex size-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive-ink"><XIcon name="error" class="size-4" /></span>
                <span v-else class="size-9 shrink-0"><XMediaThumb compact :file="{ name: upload.name, kind: upload.kind, thumbUrl: upload.preview ?? upload.result?.thumbUrl }" /></span>
                <span class="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span class="flex items-baseline justify-between gap-3 text-xs">
                        <span class="truncate font-medium">{{ upload.name }}</span>
                        <span :class="cn('shrink-0 tabular-nums', upload.status === 'failed' ? 'text-destructive-ink' : 'text-muted-foreground')">
                            <XIcon v-if="upload.status === 'done'" name="success" class="inline size-3.5 text-success-ink" />
                            <span :class="upload.status === 'done' && 'sr-only'">{{ upload.status === 'failed' ? (upload.error?.split('.')[0] ?? labels.failed) : statusText(upload) }}</span>
                        </span>
                    </span>
                    <XProgress v-if="upload.status !== 'failed' && upload.status !== 'done'" :value="upload.progress" size="sm" :active="upload.status !== 'queued'" :label="upload.name" />
                </span>
                <XButton v-if="upload.status === 'failed' && !upload.refused" size="xs" severity="neutral" scheme="outline" :title="upload.error" @click="emit('retry', upload.key)">{{ labels.retry }}</XButton>
                <XButton v-else-if="upload.status === 'failed'" icon size="xs" severity="neutral" scheme="ghost" :aria-label="`${labels.dismiss} ${upload.name}`" @click="emit('dismiss', upload.key)"><XIcon name="close" class="size-3.5" /></XButton>
            </li>
        </ul>
    </section>
</template>
