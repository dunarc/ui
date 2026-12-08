<script setup lang="ts">
import { RefreshCw, Upload, X } from '@lucide/vue';
import { computed, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton, xButtonVariants } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { cn } from '@/components/x/lib/utils';
import { XProgress } from '@/components/x/progress';
import { addFiles, describeFile, filePickerKey, formatFileSize, matchesAccept, type XExistingFile, type XFileProgress, type XFileRejection } from './files';
import XFileThumb from './XFileThumb.vue';

defineOptions({ inheritAttrs: false });

const files = defineModel<File[]>({ default: () => [] });

const props = withDefaults(
    defineProps<{
        /** Allowed types, as in HTML: ".pdf,image/*". Checked for dropped files too. */
        accept?: string;
        /** Largest file, in megabytes. */
        maxSize?: number;
        multiple?: boolean;
        /** Files already saved, listed above the new ones. */
        existing?: XExistingFile[];
        /** Upload progress. One number when the files are sent together, or one for each, keyed by filePickerKey(file). */
        progress?: number | Record<string, XFileProgress> | null;
        /** Why an upload failed, keyed by filePickerKey(file). */
        failed?: Record<string, string>;
        title?: string;
        /** What is allowed, such as "PDF or photo, up to 5 MB". */
        description?: string;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { multiple: true, title: 'Drop files here', existing: () => [], ...xConfig.components.filePicker },
);

const emit = defineEmits<{
    reject: [rejections: XFileRejection[]];
    /** Taken off the list. Stop its upload here, or delete it from the server. */
    remove: [file: File];
    /** Pressed "Try again" on a failed upload. */
    retry: [file: File];
}>();

const input = useTemplateRef<HTMLInputElement>('input');
const dragging = ref(false);
const rejections = ref<XFileRejection[]>([]);

const rejectionMessage = computed(() =>
    rejections.value
        .map(({ file, reason }) => (reason === 'type' ? `${file.name} is not an accepted file type.` : `${file.name} is larger than ${props.maxSize} MB.`))
        .join(' '),
);

function rejectionFor(file: File): XFileRejection | undefined {
    if (!matchesAccept(file, props.accept)) {
        return { file, reason: 'type' };
    }

    return props.maxSize && file.size > props.maxSize * 1024 * 1024 ? { file, reason: 'size' } : undefined;
}

function add(incoming: File[]): void {
    const accepted = incoming.filter((file) => !rejectionFor(file));

    rejections.value = incoming.flatMap((file) => rejectionFor(file) ?? []);

    if (accepted.length > 0) {
        files.value = addFiles(files.value, accepted, props.multiple);
    }

    if (rejections.value.length > 0) {
        emit('reject', rejections.value);
    }
}

function onChange(event: Event): void {
    const target = event.target as HTMLInputElement;

    add([...(target.files ?? [])]);
    // Lets the same file be picked again after it is removed.
    target.value = '';
}

function onDrop(event: DragEvent): void {
    dragging.value = false;

    if (!props.disabled) {
        add([...(event.dataTransfer?.files ?? [])]);
    }
}

function remove(file: File): void {
    rejections.value = [];
    files.value = files.value.filter((current) => current !== file);
    emit('remove', file);
    keepPlace();
}

function retry(file: File): void {
    emit('retry', file);
    keepPlace();
}

/** The pressed button is gone, so the keyboard goes on from the drop zone. */
function keepPlace(): void {
    input.value?.focus({ preventScroll: true });
}

/** Files sent together cannot be stopped one by one. */
const together = computed(() => typeof props.progress === 'number');

const rows = computed(() =>
    files.value.map((file) => {
        const key = filePickerKey(file);
        const failure = props.failed?.[key];
        const progress = typeof props.progress === 'object' ? props.progress?.[key] : props.progress;
        const size = formatFileSize(file.size);

        if (failure !== undefined) {
            return { key, file, state: 'failed' as const, text: failure };
        }

        if (progress === undefined) {
            return { key, file, state: 'ready' as const, text: describeFile(file.name, file.size) };
        }

        // Files sent together are not saved yet at 100: the server still has to answer.
        if (progress === 'processing' || (together.value && progress >= 100)) {
            return { key, file, state: 'busy' as const, percent: 100, text: 'Processing' };
        }

        return progress >= 100
            ? { key, file, state: 'done' as const, text: `Uploaded · ${size}` }
            : { key, file, state: 'busy' as const, percent: progress, text: `Uploading · ${Math.round(progress)}%` };
    }),
);

/** Read aloud when a file is done, and not at every percent. */
const summary = computed(() => {
    const names = (state: string) => rows.value.filter((row) => row.state === state).map((row) => row.file.name).join(', ');

    return [names('done') && `Uploaded: ${names('done')}.`, names('failed') && `Failed: ${names('failed')}.`].filter(Boolean).join(' ');
});

const rowClass = 'flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-2 text-sm';
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error || rejectionMessage" :required="required" :class="props.class">
        <label
            :for="control.id"
            :class="
                cn(
                    'x-file-picker relative flex flex-col items-center rounded-card border border-dashed border-border-strong bg-card px-6 py-8 text-center text-sm transition-colors has-focus-visible:border-solid has-focus-visible:border-ring',
                    (error || rejectionMessage) && 'border-destructive',
                    dragging && 'border-solid border-ring bg-muted',
                    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-muted/50',
                )
            "
            @dragenter.prevent="dragging = !disabled"
            @dragover.prevent="dragging = !disabled"
            @dragleave="dragging = false"
            @drop.prevent="onDrop"
        >
            <input
                v-bind="{ ...control, ...$attrs }"
                ref="input"
                type="file"
                class="sr-only"
                :accept="accept"
                :multiple="multiple"
                :disabled="disabled"
                @change="onChange"
            />
            <Upload class="mb-3 size-5 text-muted-foreground" :stroke-width="1.5" />
            <span class="font-medium">{{ title }}</span>
            <span v-if="description" class="mt-1 text-xs text-muted-foreground">{{ description }}</span>
            <span :class="cn(xButtonVariants({ severity: 'neutral', scheme: 'outline', size: 'sm' }), 'mt-4')" aria-hidden="true">Browse files</span>
        </label>
        <ul v-if="existing.length || files.length" class="flex flex-col gap-2" aria-label="Files">
            <li v-for="file in existing" :key="file.id" :class="rowClass">
                <XFileThumb :name="file.name" :src="file.thumbnail" />
                <span class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate font-medium">{{ file.name }}</span>
                    <span class="text-xs text-muted-foreground tabular-nums">{{ ['Saved', describeFile(file.name, file.size)].filter(Boolean).join(' · ') }}</span>
                </span>
            </li>
            <li v-for="{ key, file, state, text, percent } in rows" :key="key" :class="cn(rowClass, state === 'failed' && 'border-destructive-ink/25')">
                <XFileThumb :name="file.name" :file="file" :state="state" />
                <span class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate font-medium">{{ file.name }}</span>
                    <span :class="cn('text-xs tabular-nums', state === 'failed' ? 'text-destructive-ink' : 'text-muted-foreground')">{{ text }}</span>
                    <XProgress v-if="percent !== undefined" size="sm" class="mt-1.5 h-1" :active="percent === 100" :value="percent" :label="`Uploading ${file.name}`" />
                </span>
                <span v-if="!together" class="flex shrink-0">
                    <XButton v-if="state === 'failed'" icon severity="neutral" scheme="ghost" class="size-9" :disabled="disabled" :aria-label="`Try ${file.name} again`" @click="retry(file)"><RefreshCw class="size-4" :stroke-width="1.5" /></XButton>
                    <XButton icon severity="neutral" scheme="ghost" class="size-9" :disabled="disabled" :aria-label="state === 'busy' ? `Cancel ${file.name}` : `Remove ${file.name}`" @click="remove(file)"><X class="size-4" :stroke-width="1.5" /></XButton>
                </span>
            </li>
        </ul>
        <span role="status" class="sr-only">{{ summary }}</span>
    </XField>
</template>
