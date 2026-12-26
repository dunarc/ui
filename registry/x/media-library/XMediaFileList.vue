<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { formatFileSize } from '@/components/x/file-picker';
import { focusClass } from '@/components/x/lib/control';
import { tintClass, type XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { extensionOf, mediaKind } from './media';
import type { XMediaFile, XMediaKind } from './types';

/* A short list of files, such as the latest few on a record's page. Each row opens its file. */
const props = withDefaults(
    defineProps<{
        files: XMediaFile[];
        /** Names the list for screen readers. */
        label?: string;
        /** Shown when there are no files. */
        emptyText?: string;
        /** Where each row goes. The file itself, in a new tab, when left out. */
        href?: (file: XMediaFile) => string;
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Files', emptyText: 'No files yet', href: undefined },
);

const emit = defineEmits<{
    /** A row was clicked. Call `preventDefault()` on the event to open the file your own way, such as in XMediaDetails. */
    open: [file: XMediaFile, event: MouseEvent];
}>();

const tone: Record<XMediaKind, XTone> = { image: 'info', video: 'neutral', audio: 'warning', pdf: 'danger', word: 'info', excel: 'success', file: 'neutral' };

// Dates are in the reader's own language and time zone. The server knows neither, so they come once the list is in the browser.
const day = ref<Intl.DateTimeFormat>();

onMounted(() => (day.value = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })));

function who(file: XMediaFile): string {
    const name = typeof file.uploadedBy === 'string' ? file.uploadedBy : file.uploadedBy?.name;

    return name?.split(' ')[0] ?? '';
}

const rows = computed(() =>
    props.files.map((file) => {
        const date = file.createdAt ? new Date(file.createdAt) : null;

        return {
            file,
            extension: (extensionOf(file.name) || mediaKind(file)).slice(0, 4).toUpperCase(),
            tone: tintClass[tone[mediaKind(file)]],
            meta: [file.size !== undefined && formatFileSize(file.size), who(file), date && !Number.isNaN(date.getTime()) && day.value?.format(date)].filter(Boolean).join(' · '),
            href: props.href ? props.href(file) : file.url,
            external: !props.href,
        };
    }),
);
</script>

<template>
    <ul v-if="files.length" :aria-label="label" :class="cn('x-media-file-list flex flex-col', props.class)">
        <li v-for="row in rows" :key="row.file.id" class="border-t border-border first:border-t-0">
            <a
                :href="row.href"
                :target="row.external ? '_blank' : undefined"
                :rel="row.external ? 'noopener' : undefined"
                :class="cn('flex min-w-0 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted', focusClass)"
                @click="emit('open', row.file, $event)"
            >
                <span :class="cn('grid h-10 w-9 shrink-0 place-items-center rounded-lg border font-mono text-[0.59rem] font-bold tracking-wide', row.tone)" aria-hidden="true">{{ row.extension }}</span>
                <span class="flex min-w-0 flex-col gap-0.5">
                    <span class="truncate text-sm font-medium">{{ row.file.name }}</span>
                    <span class="truncate font-mono text-xs text-muted-foreground tabular-nums">{{ row.meta }}</span>
                </span>
            </a>
        </li>
    </ul>
    <p v-else :class="cn('x-media-file-list px-4 py-3 text-sm text-muted-foreground', props.class)">{{ emptyText }}</p>
</template>
