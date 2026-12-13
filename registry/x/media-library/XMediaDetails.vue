<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { computed, reactive, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XConfirmDialog } from '@/components/x/confirm';
import { formatFileSize } from '@/components/x/file-picker';
import { XInput } from '@/components/x/input';
import { backdropClass } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import { XTextarea } from '@/components/x/textarea';
import { xMediaLabels } from './labels';
import { canEdit, formatDuration, formatMediaDate, mediaKind, personName } from './media';
import { downloadFile } from './source';
import type { XMediaDetailsActions, XMediaFields, XMediaFile, XMediaId } from './types';
import XMediaEdit from './XMediaEdit.vue';
import XMediaPreview from './XMediaPreview.vue';
import XMediaReplace from './XMediaReplace.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });
/** The file shown. The arrows move it through `files`. */
const current = defineModel<XMediaId | null>('id', { default: null });

const props = withDefaults(
    defineProps<{
        files: XMediaFile[];
        /** Every file in the library, for "3 of 312". */
        total?: number;
        actions?: XMediaDetailsActions;
        labels?: Partial<typeof xMediaLabels>;
        /** Ratios for cropping, such as ['free', '1:1', '4:3', '16:9', '3:2']. */
        ratios?: string[];
    }>(),
    { actions: () => ({}) },
);

defineSlots<{
    /** More fields under Caption, such as a photographer or a licence. */
    fields?: (props: { file: XMediaFile }) => unknown;
}>();

const words = computed(() => ({ ...xMediaLabels, ...props.labels }));
const index = computed(() => props.files.findIndex((file) => file.id === current.value));
const file = computed(() => props.files[index.value]);
const kind = computed(() => (file.value ? mediaKind(file.value) : 'file'));

const fields = reactive<XMediaFields>({ alt: '', title: '', caption: '', description: '' });
const status = ref<'idle' | 'saving' | 'saved' | 'failed'>('idle');
const copied = ref(false);
const confirming = ref(false);
const deleting = ref(false);
const editing = ref(false);
const replacing = ref(false);

watch(
    file,
    (value, previous) => {
        if (value && value.id !== previous?.id) {
            Object.assign(fields, { alt: value.alt ?? '', title: value.title ?? '', caption: value.caption ?? '', description: value.description ?? '' });
            status.value = 'idle';
        }
    },
    { immediate: true },
);

/** Saves a field when you leave it, if it changed. */
async function save(name: keyof XMediaFields): Promise<void> {
    if (!file.value || !props.actions.update || (fields[name] ?? '') === (file.value[name] ?? '')) {
        return;
    }

    status.value = 'saving';

    try {
        await props.actions.update(file.value.id, { [name]: fields[name] });
        status.value = 'saved';
    } catch {
        status.value = 'failed';
    }
}

function step(by: number): void {
    const next = props.files[(index.value + by + props.files.length) % props.files.length];

    if (next) {
        current.value = next.id;
    }
}

function onKeydown(event: KeyboardEvent): void {
    const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [role="slider"], [contenteditable="true"]');

    if (!typing && props.files.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
    }
}

// A swipe on the preview moves between files on touch screens.
let swipeStart: { x: number; y: number } | null = null;

function onPointerDown(event: PointerEvent): void {
    swipeStart = event.pointerType === 'touch' ? { x: event.clientX, y: event.clientY } : null;
}

function onPointerUp(event: PointerEvent): void {
    if (swipeStart && props.files.length > 1) {
        const [dx, dy] = [event.clientX - swipeStart.x, event.clientY - swipeStart.y];

        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            step(dx < 0 ? 1 : -1);
        }
    }

    swipeStart = null;
}

async function copyUrl(): Promise<void> {
    if (file.value) {
        await navigator.clipboard?.writeText(new URL(file.value.url, location.href).href);
        copied.value = true;
        setTimeout(() => (copied.value = false), 1600);
    }
}

const inUse = computed(() => file.value?.usages?.length ?? 0);

async function remove(): Promise<void> {
    const gone = file.value;

    if (!gone || !props.actions.remove) {
        return;
    }

    deleting.value = true;

    try {
        await props.actions.remove([gone.id]);
    } finally {
        deleting.value = false;
    }

    confirming.value = false;

    // The next file takes its place, or the dialog closes on the last one.
    const left = props.files.filter((item) => item.id !== gone.id);

    if (left.length) {
        current.value = (left[Math.min(index.value, left.length - 1)] ?? left[0]!).id;
    } else {
        open.value = false;
    }
}

async function replaceWith(next: File, edited: boolean): Promise<void> {
    if (file.value && props.actions.replace) {
        await props.actions.replace(file.value.id, next, edited);
    }
}

const facts = computed(() => {
    const value = file.value;

    if (!value) {
        return [];
    }

    const size = value.width && value.height ? `${value.width} × ${value.height}` : '';

    return [
        { label: words.value.uploadedOn, text: formatMediaDate(value.createdAt) },
        { label: words.value.uploadedBy, text: personName(value.uploadedBy), avatar: typeof value.uploadedBy === 'object' ? value.uploadedBy?.avatar : null },
        { label: words.value.fileType, text: value.mime ?? '' },
        { label: words.value.fileSize, text: value.size !== undefined ? formatFileSize(value.size) : '' },
        { label: words.value.dimensions, text: size },
        { label: words.value.length, text: value.duration !== undefined ? formatDuration(value.duration) : '' },
        { label: words.value.pages, text: value.pages ? String(value.pages) : '' },
    ].filter((fact) => fact.text);
});

const statusText = computed(() => ({ idle: '', saving: words.value.saving, saved: words.value.saved, failed: words.value.saveFailed })[status.value]);
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                v-if="file"
                :aria-describedby="undefined"
                class="x-media-details fixed inset-0 z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none sm:inset-6 sm:rounded-card sm:border sm:border-border"
                @keydown="onKeydown"
            >
                <header class="flex items-center gap-2 border-b border-border py-2.5 pr-2.5 pl-5">
                    <DialogTitle class="min-w-0 flex-1 truncate text-base font-semibold" :title="file.name">{{ file.name }}</DialogTitle>
                    <template v-if="files.length > 1">
                        <span class="hidden text-sm text-muted-foreground tabular-nums sm:inline">{{ words.position(index + 1, total ?? files.length) }}</span>
                        <XButton icon severity="neutral" scheme="ghost" :aria-label="words.previous" @click="step(-1)"><XIcon name="chevronLeft" class="size-4" /></XButton>
                        <XButton icon severity="neutral" scheme="ghost" :aria-label="words.next" @click="step(1)"><XIcon name="chevronRight" class="size-4" /></XButton>
                        <span class="mx-1 h-5 w-px bg-border" aria-hidden="true" />
                    </template>
                    <DialogClose as-child>
                        <XButton icon severity="neutral" scheme="ghost" :aria-label="words.close"><XIcon name="close" class="size-4" /></XButton>
                    </DialogClose>
                </header>

                <div class="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
                    <!-- Preview -->
                    <section
                        :aria-label="words.preview"
                        class="flex h-[45dvh] shrink-0 flex-col bg-muted md:h-auto md:min-w-0 md:flex-1"
                        @pointerdown="onPointerDown"
                        @pointerup="onPointerUp"
                    >
                        <XMediaPreview :file="file" :labels="words" class="min-h-0 flex-1" />
                        <div v-if="actions.replace" class="flex justify-center gap-2 pb-4">
                            <XButton v-if="actions.replace && canEdit(file)" size="sm" severity="neutral" scheme="outline" class="bg-card" @click="editing = true"><XIcon name="crop" class="size-4" />{{ words.editImage }}</XButton>
                            <XButton size="sm" severity="neutral" scheme="outline" class="bg-card" @click="replacing = true"><XIcon name="replace" class="size-4" />{{ words.replaceFile }}</XButton>
                        </div>
                    </section>

                    <!-- Details -->
                    <aside class="flex flex-col md:w-96 md:shrink-0 md:border-l md:border-border">
                        <div class="flex flex-col gap-5 p-5 md:min-h-0 md:flex-1 md:overflow-y-auto">
                            <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                                <template v-for="fact in facts" :key="fact.label">
                                    <dt class="text-muted-foreground">{{ fact.label }}</dt>
                                    <dd class="flex min-w-0 items-center gap-2 break-words">
                                        <img v-if="fact.avatar" :src="fact.avatar" alt="" class="size-5 rounded-full object-cover" />{{ fact.text }}
                                    </dd>
                                </template>
                            </dl>

                            <template v-if="actions.update">
                                <XTextarea v-if="kind === 'image'" v-model="fields.alt" :label="words.alt" :hint="words.altHint" :rows="2" autosize @blur="save('alt')" />
                                <XInput v-model="fields.title" :label="words.fieldTitle" @blur="save('title')" />
                                <XInput v-model="fields.caption" :label="words.caption" :placeholder="words.optional" @blur="save('caption')" />
                                <XTextarea v-model="fields.description" :label="words.description" :placeholder="words.optional" :rows="2" autosize @blur="save('description')" />
                            </template>
                            <slot name="fields" :file="file" />

                            <div class="flex flex-col gap-1.5">
                                <span class="text-sm font-medium">{{ words.fileUrl }}</span>
                                <div class="flex gap-2">
                                    <XInput :model-value="file.url" readonly :aria-label="words.fileUrl" class="font-mono text-xs" />
                                    <XButton icon severity="neutral" scheme="outline" :aria-label="copied ? words.copied : words.copyUrl" @click="copyUrl">
                                        <XIcon :name="copied ? 'check' : 'copy'" class="size-4" />
                                    </XButton>
                                </div>
                                <span class="sr-only" aria-live="polite">{{ copied ? words.copied : '' }}</span>
                            </div>

                            <div v-if="file.usages?.length" class="flex flex-col gap-1.5">
                                <span class="text-sm font-medium">{{ words.usedOn }}</span>
                                <ul class="flex flex-col gap-1 text-sm">
                                    <li v-for="usage in file.usages" :key="usage.label">
                                        <a v-if="usage.url" :href="usage.url" class="underline underline-offset-3 hover:text-muted-foreground">{{ usage.label }}</a>
                                        <span v-else>{{ usage.label }}</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <footer class="flex items-center gap-2 border-t border-border px-5 py-3.5">
                            <span :class="cn('flex flex-1 items-center gap-1.5 text-xs', status === 'failed' ? 'text-destructive-ink' : 'text-muted-foreground')" aria-live="polite">
                                <XIcon v-if="status === 'saved'" name="check" class="size-3.5" />{{ statusText }}
                            </span>
                            <XButton size="sm" severity="neutral" scheme="outline" @click="(actions.download ?? ((list) => list.forEach(downloadFile)))([file])">
                                <XIcon name="download" class="size-4" />{{ words.download }}
                            </XButton>
                            <XButton v-if="actions.remove" size="sm" severity="danger" scheme="outline" @click="confirming = true"><XIcon name="delete" class="size-4" />{{ words.delete }}</XButton>
                        </footer>
                    </aside>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>

    <XConfirmDialog
        v-if="file"
        v-model:open="confirming"
        :title="words.deleteTitle(file.name)"
        :description="inUse ? words.deleteInUse(inUse) : words.deleteText"
        :confirm-label="words.deleteFile"
        :cancel-label="words.cancel"
        :confirm-phrase="inUse ? words.deletePhrase : undefined"
        :loading="deleting"
        @confirm="remove"
    >
        <ul v-if="inUse" class="list-disc pl-5 text-sm">
            <li v-for="usage in file.usages" :key="usage.label">{{ usage.label }}</li>
        </ul>
    </XConfirmDialog>
    <XMediaEdit
        v-if="file && canEdit(file)"
        v-model:open="editing"
        :file="file"
        :labels="words"
        :ratios="ratios"
        :can-restore="Boolean(file.edited && actions.restore)"
        :save="(next: File) => replaceWith(next, true)"
        :restore="() => actions.restore!(file!.id)"
    />
    <XMediaReplace v-if="file" v-model:open="replacing" :file="file" :labels="words" :save="(next: File) => replaceWith(next, false)" />
</template>
