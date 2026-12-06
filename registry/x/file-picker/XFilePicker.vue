<script setup lang="ts">
import { CircleCheck, File as FileIcon, FileText, Image, Upload, X } from '@lucide/vue';
import { computed, ref } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { XButton, xButtonVariants } from '@/components/x/button';
import { XField } from '@/components/x/field';
import { cn } from '@/components/x/lib/utils';
import { XProgress } from '@/components/x/progress';
import { addFiles, filePickerKey, formatFileSize, matchesAccept, type XExistingFile, type XFileRejection } from './files';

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
        /** Upload progress from 0 to 100, keyed by filePickerKey(file). */
        progress?: Record<string, number>;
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
    { multiple: true, title: 'Drop files here', existing: () => [] },
);

const emit = defineEmits<{ reject: [rejections: XFileRejection[]] }>();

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
    const input = event.target as HTMLInputElement;

    add([...(input.files ?? [])]);
    // Lets the same file be picked again after it is removed.
    input.value = '';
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
}

function progressOf(file: File): number | undefined {
    return props.progress?.[filePickerKey(file)];
}

function iconFor(name: string): Component {
    if (/\.(jpe?g|png|webp|gif|avif|heic|svg)$/i.test(name)) {
        return Image;
    }

    return /\.(pdf|docx?|txt|md)$/i.test(name) ? FileText : FileIcon;
}

const rowClass = 'flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-sm';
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
                <component :is="iconFor(file.name)" class="size-4 shrink-0 text-muted-foreground" :stroke-width="1.5" />
                <span class="min-w-0 flex-1 truncate">{{ file.name }}</span>
                <span class="shrink-0 text-xs text-muted-foreground">Saved</span>
            </li>
            <li v-for="file in files" :key="filePickerKey(file)" :class="rowClass">
                <component :is="iconFor(file.name)" class="size-4 shrink-0 text-muted-foreground" :stroke-width="1.5" />
                <span class="flex min-w-0 flex-1 flex-col gap-1">
                    <span class="truncate">{{ file.name }}</span>
                    <XProgress v-if="progressOf(file) !== undefined" size="sm" :value="progressOf(file)!" :label="`Uploading ${file.name}`" />
                    <span v-else class="text-xs text-muted-foreground tabular-nums">{{ formatFileSize(file.size) }}</span>
                </span>
                <XButton
                    v-if="progressOf(file) === undefined"
                    icon
                    severity="neutral"
                    scheme="ghost"
                    class="size-8 shrink-0"
                    :disabled="disabled"
                    :aria-label="`Remove ${file.name}`"
                    @click="remove(file)"
                >
                    <X class="size-4" :stroke-width="1.5" />
                </XButton>
                <CircleCheck v-else-if="progressOf(file)! >= 100" class="size-4 shrink-0 text-success" :stroke-width="1.5" role="img" aria-label="Uploaded" />
                <span v-else class="shrink-0 text-xs text-muted-foreground tabular-nums">{{ Math.round(progressOf(file)!) }}%</span>
            </li>
        </ul>
    </XField>
</template>
