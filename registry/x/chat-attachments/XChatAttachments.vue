<script setup lang="ts">
import { onBeforeUnmount, shallowRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { formatFileSize } from '@/components/x/file-picker';
import { XImageZoom } from '@/components/x/image-zoom';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { fileNameOf, fileTypeOf } from './files';
import type { XChatFile } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = defineProps<{
    files: XChatFile[];
    /** Shows a remove button on each file. */
    removable?: boolean;
    /** Pictures become buttons that emit `open`, such as to show them large or mark them up. */
    openable?: boolean;
    /** Read before a picture's name on its button. */
    openLabel?: string;
    /** Files that were marked up, which say so under their name. */
    marked?: XChatFile[];
    /** Pictures that open zoom in a little on hover. A number sets how far, such as 1.6. Off unless you ask for it. */
    zoom?: boolean | number;
    class?: HTMLAttributes['class'];
}>();

defineEmits<{ remove: [index: number]; open: [index: number] }>();

// Pictures the person picked are shown from memory, and the memory is let go when they are removed.
const previews = shallowRef(new Map<File, string>());

watch(
    () => props.files,
    (files) => {
        const next = new Map<File, string>();

        for (const file of files) {
            if (file instanceof File && file.type.startsWith('image/')) {
                next.set(file, previews.value.get(file) ?? URL.createObjectURL(file));
            }
        }

        previews.value.forEach((url, file) => next.has(file) || URL.revokeObjectURL(url));
        previews.value = next;
    },
    { immediate: true },
);

onBeforeUnmount(() => previews.value.forEach((url) => URL.revokeObjectURL(url)));

const imageOf = (file: XChatFile) => (file instanceof File ? previews.value.get(file) : fileTypeOf(file).startsWith('image/') ? file.url : undefined);
const iconOf = (file: XChatFile) => (/sheet|excel|csv/.test(fileTypeOf(file) + fileNameOf(file)) ? xIcons.fileSheet : /pdf|text|word|document/.test(fileTypeOf(file)) ? xIcons.fileText : xIcons.file);
const sizeOf = (file: XChatFile) => (file.size !== undefined ? formatFileSize(file.size) : fileTypeOf(file).split('/').pop()?.toUpperCase());
const detailOf = (file: XChatFile) => [props.marked?.includes(file) && 'Marked up', sizeOf(file)].filter(Boolean).join(' · ');
const canOpen = (file: XChatFile) => props.openable && Boolean(imageOf(file));
</script>

<template>
    <ul v-if="files.length" aria-label="Attached files" :class="cn('x-chat-attachments flex flex-wrap gap-2.5', props.class)">
        <li v-for="(file, index) in files" :key="index" class="flex max-w-full min-w-0 items-center gap-2.5 rounded-xl border border-border bg-card py-1.5 ps-1.5 pe-1.5">
            <component
                :is="canOpen(file) ? 'button' : 'span'"
                :type="canOpen(file) ? 'button' : undefined"
                :class="['flex min-w-0 items-center gap-2.5 text-start', canOpen(file) && cn('-m-1 cursor-zoom-in rounded-lg p-1', focusClass), !removable && 'pe-2']"
                @click="canOpen(file) && $emit('open', index)"
            >
                <XImageZoom v-if="imageOf(file)" :src="imageOf(file)" area="li" :zoom="typeof zoom === 'number' ? zoom : 1.4" :disabled="zoom === false || !canOpen(file)" class="size-9 shrink-0 rounded-lg" />
                <span v-else class="flex size-9 shrink-0 items-center justify-center"><XIcon tone :icon="iconOf(file)" class="size-5" aria-hidden="true" /></span>
                <span class="flex min-w-0 flex-col leading-tight">
                    <span class="truncate text-sm font-medium"><span v-if="canOpen(file)" class="sr-only">{{ `${openLabel ?? 'Open'} ` }}</span>{{ fileNameOf(file) }}</span>
                    <span v-if="detailOf(file)" class="text-xs text-muted-foreground">{{ detailOf(file) }}</span>
                </span>
            </component>
            <button
                v-if="removable"
                type="button"
                :aria-label="`Remove ${fileNameOf(file)}`"
                :class="cn('flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground', focusClass)"
                @click="$emit('remove', index)"
            >
                <XIcon name="close" class="size-3.5" aria-hidden="true" />
            </button>
        </li>
    </ul>
</template>
