<script setup lang="ts">
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { formatFileSize } from '@/components/x/file-picker';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XProgress } from '@/components/x/progress';
import type { xMediaLabels } from './labels';
import { columnClass, columnStyle, describeMedia, formatDuration, formatMediaDate, isGif, mediaDimensions, mediaKind, personName, typeLabel } from './media';
import type { XMediaColumns, XMediaFile, XMediaId, XMediaUpload } from './types';
import XMediaThumb from './XMediaThumb.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const selected = defineModel<XMediaId[]>('selected', { default: () => [] });

const props = defineProps<{
    files: XMediaFile[];
    uploads?: XMediaUpload[];
    view?: 'grid' | 'list';
    /** Clicks tick files instead of opening them. */
    selecting?: boolean;
    /** A click picks this file alone. */
    single?: boolean;
    /** Most files that can be ticked. */
    max?: number;
    /** Files that can't be picked, such as ones already added. */
    unavailable?: XMediaId[];
    /** The file shown in a details panel beside the grid. */
    active?: XMediaId | null;
    /** A small button on each tile that opens its details, for phones. */
    infoButton?: boolean;
    /** Files can be dragged, such as onto a folder. */
    draggable?: boolean;
    /** Smaller tiles, such as in the chooser. */
    dense?: boolean;
    /** A set number of columns. Without it, as many tiles fit as the width allows. */
    columns?: XMediaColumns;
    labels: typeof xMediaLabels;
    label: string;
}>();

const emit = defineEmits<{
    /** A click, or Enter, while not selecting. */
    open: [file: XMediaFile];
    /** Enter while selecting. */
    enter: [file: XMediaFile];
    /** A file was ticked or unticked by a click, so a details panel can follow it. */
    focusFile: [file: XMediaFile];
    info: [file: XMediaFile];
    retry: [key: string];
    dismiss: [key: string];
}>();

const root = ref<HTMLElement>();
const focused = ref<XMediaId | null>(null);
let anchor: number | null = null;

const pending = computed(() => (props.uploads ?? []).filter((upload) => upload.status !== 'done'));
const isOn = (file: XMediaFile) => selected.value.includes(file.id);
const isOff = (file: XMediaFile) => props.unavailable?.includes(file.id) ?? false;
const tabId = computed(() => (props.files.some((file) => file.id === focused.value) ? focused.value : props.files[0]?.id));

function toggle(file: XMediaFile, index: number, shift: boolean): void {
    if (isOff(file)) {
        return;
    }

    if (props.single) {
        selected.value = isOn(file) ? [] : [file.id];
    } else if (shift && anchor !== null) {
        // Shift ticks every file between the last one clicked and this one.
        const [from, to] = [Math.min(anchor, index), Math.max(anchor, index)];
        const range = props.files.slice(from, to + 1).filter((item) => !isOff(item)).map((item) => item.id);
        const next = [...new Set([...selected.value, ...range])];

        selected.value = props.max ? next.slice(0, props.max) : next;
    } else if (isOn(file)) {
        selected.value = selected.value.filter((id) => id !== file.id);
    } else if (!props.max || selected.value.length < props.max) {
        selected.value = [...selected.value, file.id];
    }

    anchor = index;
    emit('focusFile', file);
}

function onClick(file: XMediaFile, index: number, event: MouseEvent): void {
    focused.value = file.id;

    if (props.selecting) {
        toggle(file, index, event.shiftKey);
    } else {
        emit('open', file);
    }
}

/** The tile below or above: the nearest one in the next row. */
function vertical(items: HTMLElement[], current: HTMLElement, down: boolean): HTMLElement | undefined {
    const box = current.getBoundingClientRect();
    const rows = items.filter((item) => {
        const top = item.getBoundingClientRect().top;

        return down ? top > box.top + 4 : top < box.top - 4;
    });
    const rowTop = down ? Math.min(...rows.map((item) => item.getBoundingClientRect().top)) : Math.max(...rows.map((item) => item.getBoundingClientRect().top));
    const row = rows.filter((item) => Math.abs(item.getBoundingClientRect().top - rowTop) < 4);

    return row.sort((a, b) => Math.abs(a.getBoundingClientRect().left - box.left) - Math.abs(b.getBoundingClientRect().left - box.left))[0];
}

function onKeydown(event: KeyboardEvent, file: XMediaFile, index: number): void {
    const items = [...(root.value?.querySelectorAll<HTMLElement>('[data-media-item]') ?? [])];
    const current = event.currentTarget as HTMLElement;
    const list = props.view === 'list';
    let next: HTMLElement | undefined;

    if (event.key === 'ArrowRight' && !list) next = items[index + 1];
    else if (event.key === 'ArrowLeft' && !list) next = items[index - 1];
    else if (event.key === 'ArrowDown') next = list ? items[index + 1] : vertical(items, current, true);
    else if (event.key === 'ArrowUp') next = list ? items[index - 1] : vertical(items, current, false);
    else if (event.key === 'Home') next = items[0];
    else if (event.key === 'End') next = items.at(-1);
    else if (event.key === ' ' && props.selecting) {
        event.preventDefault();
        toggle(file, index, event.shiftKey);

        return;
    } else if (event.key === 'Enter' && props.selecting) {
        event.preventDefault();
        emit('enter', file);

        return;
    } else {
        return;
    }

    event.preventDefault();

    if (next) {
        focused.value = props.files[items.indexOf(next)]?.id ?? null;
        next.focus();
    }
}

function onDragStart(event: DragEvent, file: XMediaFile): void {
    const ids = isOn(file) ? selected.value : [file.id];

    event.dataTransfer?.setData('application/x-media-ids', JSON.stringify(ids));
    event.dataTransfer!.effectAllowed = 'move';
}

const tileClass = (file: XMediaFile) =>
    cn(
        'relative block aspect-square w-full overflow-hidden rounded-lg bg-muted outline-offset-2 transition-[outline-color]',
        (isOn(file) || (!props.selecting && props.active === file.id)) && 'outline-2 outline-primary',
        props.active === file.id && props.selecting && !isOn(file) && 'outline-2 outline-border-strong',
    );

const statusText = (upload: XMediaUpload) =>
    upload.status === 'failed' ? upload.error : upload.status === 'queued' ? props.labels.waiting : upload.status === 'processing' ? props.labels.processing : `${upload.progress}%`;
</script>

<template>
    <div ref="root" class="x-media-grid @container">
        <!-- Grid -->
        <ul v-if="view !== 'list'" :aria-label="label" :class="cn('grid gap-x-4 gap-y-5', dense && 'gap-x-3 gap-y-4', columns ? columnClass : dense ? 'grid-cols-[repeat(auto-fill,minmax(min(7.5rem,calc(50%-0.375rem)),1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(min(9.5rem,calc(50%-0.5rem)),1fr))]')" :style="columns ? columnStyle(columns) : undefined">
            <li v-for="upload in pending" :key="upload.key" class="flex min-w-0 flex-col gap-2" :data-status="upload.status">
                <span :class="cn('relative block aspect-square w-full overflow-hidden rounded-lg bg-muted', upload.status === 'failed' && 'bg-destructive/10 text-destructive-ink')">
                    <template v-if="upload.status !== 'failed'">
                        <XMediaThumb :file="{ name: upload.name, kind: upload.kind, thumbUrl: upload.preview }" class="opacity-60" />
                        <span class="absolute inset-x-3 bottom-3 flex flex-col gap-1.5 rounded-md bg-card/90 p-2 text-xs tabular-nums">
                            <span aria-hidden="true">{{ statusText(upload) }}</span>
                            <XProgress :value="upload.progress" size="sm" :active="upload.status !== 'queued'" :label="`${upload.name}: ${statusText(upload)}`" />
                        </span>
                    </template>
                    <span v-else class="flex size-full flex-col items-center justify-center gap-2 p-3 text-center text-xs">
                        <XIcon tone name="fileError" class="size-6" />
                        <span role="status">{{ upload.error }}</span>
                        <span class="flex gap-1">
                            <XButton v-if="!upload.refused" size="xs" severity="neutral" scheme="outline" class="bg-card" @click="emit('retry', upload.key)">{{ labels.retry }}</XButton>
                            <XButton icon size="xs" severity="neutral" scheme="ghost" :aria-label="`${labels.dismiss} ${upload.name}`" @click="emit('dismiss', upload.key)"><XIcon name="close" class="size-3.5" /></XButton>
                        </span>
                    </span>
                </span>
                <span class="truncate text-sm font-medium">{{ upload.name }}</span>
            </li>
            <li v-for="(file, index) in files" :key="file.id" class="relative min-w-0">
                <button
                    type="button"
                    data-media-item
                    :tabindex="file.id === tabId ? 0 : -1"
                    :aria-pressed="selecting ? isOn(file) : undefined"
                    :aria-disabled="isOff(file) || undefined"
                    :draggable="draggable"
                    :class="cn('group flex w-full min-w-0 flex-col gap-2 rounded-lg text-left', focusClass, isOff(file) && 'cursor-not-allowed')"
                    @click="onClick(file, index, $event)"
                    @keydown="onKeydown($event, file, index)"
                    @focus="focused = file.id"
                    @dragstart="onDragStart($event, file)"
                >
                    <span :class="tileClass(file)">
                        <XMediaThumb :file="file" :class="cn('transition-transform', isOff(file) && 'opacity-40')" />
                        <span v-if="isGif(file)" class="absolute bottom-2 left-2 rounded bg-black/70 px-1.5 py-0.5 text-[0.625rem] font-semibold text-white">GIF</span>
                        <span v-else-if="mediaKind(file) === 'video'" class="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[0.6875rem] font-medium text-white tabular-nums">
                            <XIcon name="video" class="size-3 fill-current" />{{ file.duration !== undefined ? formatDuration(file.duration) : '' }}
                        </span>
                        <span v-if="isOff(file)" class="absolute inset-x-2 top-2 rounded bg-card/90 px-1.5 py-0.5 text-center text-xs font-medium">{{ labels.alreadyAdded }}</span>
                        <span v-else-if="file.badge && !selecting" class="absolute top-2 right-2 max-w-[calc(100%-1rem)] truncate rounded-md border border-border bg-card px-2 py-0.5 text-xs text-muted-foreground">{{ file.badge }}</span>
                        <span
                            v-else-if="selecting"
                            :class="
                                cn(
                                    'absolute top-2 right-2 flex size-5 items-center justify-center rounded-[min(var(--radius),0.3rem)] border border-white/80 bg-black/25 text-primary-foreground transition-colors',
                                    isOn(file) && 'border-primary bg-primary',
                                )
                            "
                        >
                            <XIcon v-if="isOn(file)" name="check" :stroke-extra="1" class="size-3.5" />
                        </span>
                    </span>
                    <span class="flex min-w-0 flex-col gap-0.5 px-0.5">
                        <span class="truncate text-sm font-medium" :title="file.name">{{ file.name }}</span>
                        <span class="truncate text-xs text-muted-foreground">{{ describeMedia(file, labels.kinds) }}</span>
                    </span>
                </button>
                <XButton
                    v-if="infoButton"
                    icon
                    size="xs"
                    severity="neutral"
                    scheme="outline"
                    class="absolute top-2 left-2 size-7 rounded-full bg-card/95"
                    :aria-label="`${labels.details}: ${file.name}`"
                    @click="emit('info', file)"
                >
                    <XIcon name="info" class="size-3.5" />
                </XButton>
            </li>
        </ul>

        <!-- List -->
        <div v-else class="relative overflow-x-auto rounded-lg border border-border">
            <table class="w-full min-w-[30rem] text-sm">
                <caption class="sr-only">{{ label }}</caption>
                <thead>
                    <tr class="border-b border-border text-left text-xs text-muted-foreground">
                        <th v-if="selecting" scope="col" class="w-10 px-3 py-2.5"><span class="sr-only">{{ labels.select }}</span></th>
                        <th scope="col" class="px-3 py-2.5 font-medium">{{ labels.name }}</th>
                        <th scope="col" class="px-3 py-2.5 font-medium">{{ labels.type }}</th>
                        <th scope="col" class="px-3 py-2.5 font-medium">{{ labels.size }}</th>
                        <th scope="col" class="hidden px-3 py-2.5 font-medium @3xl:table-cell">{{ labels.dimensions }}</th>
                        <th scope="col" class="hidden px-3 py-2.5 font-medium @3xl:table-cell">{{ labels.uploadedBy }}</th>
                        <th scope="col" class="px-3 py-2.5 font-medium">{{ labels.uploadedOn }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="upload in pending" :key="upload.key" class="border-b border-border last:border-0">
                        <td v-if="selecting" />
                        <td class="px-3 py-2" colspan="99">
                            <span class="flex items-center gap-3">
                                <span class="size-10 shrink-0"><XMediaThumb compact :file="{ name: upload.name, kind: upload.kind, thumbUrl: upload.preview }" /></span>
                                <span class="flex min-w-0 flex-1 flex-col gap-1.5">
                                    <span class="flex justify-between gap-3"><span class="truncate font-medium">{{ upload.name }}</span><span :class="cn('shrink-0 text-xs tabular-nums', upload.status === 'failed' ? 'text-destructive-ink' : 'text-muted-foreground')">{{ statusText(upload) }}</span></span>
                                    <XProgress v-if="upload.status !== 'failed'" :value="upload.progress" size="sm" :label="upload.name" />
                                </span>
                                <XButton v-if="upload.status === 'failed' && !upload.refused" size="xs" severity="neutral" scheme="outline" @click="emit('retry', upload.key)">{{ labels.retry }}</XButton>
                                <XButton v-else-if="upload.status === 'failed'" icon size="xs" severity="neutral" scheme="ghost" :aria-label="`${labels.dismiss} ${upload.name}`" @click="emit('dismiss', upload.key)"><XIcon name="close" class="size-3.5" /></XButton>
                            </span>
                        </td>
                    </tr>
                    <tr
                        v-for="(file, index) in files"
                        :key="file.id"
                        :class="cn('border-b border-border last:border-0 hover:bg-muted/50', isOn(file) && 'bg-muted/60', isOff(file) && 'opacity-50')"
                        :draggable="draggable"
                        @dragstart="onDragStart($event, file)"
                        @click="onClick(file, index, $event)"
                    >
                        <td v-if="selecting" class="px-3 py-2">
                            <span :class="cn('flex size-4 items-center justify-center rounded-[min(var(--radius),0.25rem)] border border-border-strong text-primary-foreground', isOn(file) && 'border-primary bg-primary')">
                                <XIcon v-if="isOn(file)" name="check" :stroke-extra="1" class="size-3" />
                            </span>
                        </td>
                        <td class="max-w-72 px-3 py-2">
                            <button
                                type="button"
                                data-media-item
                                :tabindex="file.id === tabId ? 0 : -1"
                                :aria-pressed="selecting ? isOn(file) : undefined"
                                :aria-disabled="isOff(file) || undefined"
                                :class="cn('flex w-full min-w-0 items-center gap-3 rounded-md text-left', focusClass)"
                                @click.stop="onClick(file, index, $event)"
                                @keydown="onKeydown($event, file, index)"
                                @focus="focused = file.id"
                            >
                                <span class="size-10 shrink-0"><XMediaThumb compact :file="file" /></span>
                                <span class="truncate font-medium" :title="file.name">{{ file.name }}</span>
                                <span v-if="file.badge" class="shrink-0 rounded-md border border-border px-1.5 py-0.5 text-xs font-normal text-muted-foreground">{{ file.badge }}</span>
                            </button>
                        </td>
                        <td class="px-3 py-2 whitespace-nowrap text-muted-foreground">{{ typeLabel(file, labels.kinds) }}</td>
                        <td class="px-3 py-2 whitespace-nowrap text-muted-foreground tabular-nums">{{ file.size !== undefined ? formatFileSize(file.size) : '' }}</td>
                        <td class="hidden px-3 py-2 whitespace-nowrap text-muted-foreground tabular-nums @3xl:table-cell">{{ mediaDimensions(file) }}</td>
                        <td class="hidden px-3 py-2 whitespace-nowrap @3xl:table-cell">
                            <span v-if="file.uploadedBy" class="flex items-center gap-2">
                                <img v-if="typeof file.uploadedBy === 'object' && file.uploadedBy.avatar" :src="file.uploadedBy.avatar" alt="" class="size-5 rounded-full object-cover" />
                                {{ personName(file.uploadedBy) }}
                            </span>
                        </td>
                        <td class="px-3 py-2 whitespace-nowrap text-muted-foreground tabular-nums">{{ formatMediaDate(file.createdAt) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>
