<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XConfirmDialog } from '@/components/x/confirm';
import { XDialog } from '@/components/x/dialog';
import { XDropdownMenu, XDropdownMenuRadio } from '@/components/x/dropdown-menu';
import { XEmptyState } from '@/components/x/empty-state';
import { formatFileSize } from '@/components/x/file-picker';
import { XInput } from '@/components/x/input';
import { xIcons } from '@/components/x/lib/icons';
import { useMediaQuery } from '@/components/x/lib/media';
import { cn } from '@/components/x/lib/utils';
import { XSelectButton } from '@/components/x/select-button';
import { XTreeView, type XTreeId, type XTreeItem } from '@/components/x/tree-view';
import { useWindowDrop } from './drop';
import { xMediaLabels } from './labels';
import { columnClass, columnStyle, defaultQuery, filterCount, filterMedia, xMediaKinds } from './media';
import { useMediaSource, type XMediaSourceProps } from './source';
import type { XMediaColumns, XMediaFields, XMediaFile, XMediaFolder, XMediaId, XMediaKind, XMediaQuery, XMediaSort } from './types';
import XMediaDetails from './XMediaDetails.vue';
import XMediaFilters from './XMediaFilters.vue';
import XMediaGrid from './XMediaGrid.vue';
import XUploadDock from './XUploadDock.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<
        XMediaSourceProps & {
            /** Folders beside the grid. Off unless you pass them, so every file sits in one flat library. */
            folders?: XMediaFolder[];
            /** The kinds of file the Type filter offers. */
            kinds?: XMediaKind[];
            /** Files per page, and per "Load more". */
            perPage?: number;
            /** A set number of grid columns, such as 6 or { base: 2, md: 4, xl: 8 }. Without it, as many tiles fit as the width allows. */
            columns?: XMediaColumns;
            /** Ratios for cropping a picture, such as ['free', '1:1', '4:5']. */
            ratios?: string[];
            /** Where the grid or list choice is remembered on this device. Set it to false to forget it. */
            remember?: string | false;
            /** `page` has its own title above the grid. `panel` sits in one card with a sort menu and a footer, such as in a tab of a record. */
            variant?: 'page' | 'panel';
            /** The size of every file, in bytes, shown in the panel's footer. */
            totalSize?: number;
            class?: HTMLAttributes['class'];
        }
    >(),
    {
        kinds: () => xMediaKinds,
        perPage: xConfig.components.mediaLibrary?.perPage ?? 24,
        maxSize: xConfig.components.mediaLibrary?.maxSize,
        ratios: () => xConfig.components.mediaLibrary?.ratios ?? ['free', '1:1', '4:3', '16:9', '3:2'],
        remember: 'x-media-library-view',
        variant: xConfig.components.mediaLibrary?.variant ?? 'page',
        totalSize: undefined,
    },
);

const emit = defineEmits<{
    /** Files that passed the type and size checks. Send them, and pass their progress to `uploading`. */
    upload: [files: File[], folder: XMediaId | null];
    update: [id: XMediaId, fields: XMediaFields];
    remove: [ids: XMediaId[]];
    replace: [id: XMediaId, file: File, options: { edited: boolean }];
    restore: [id: XMediaId];
    /** Several files, such as for a zip from your server. One file downloads by itself. */
    download: [files: XMediaFile[]];
    /** The next page, when the server pages the list. */
    loadMore: [page: number];
    createFolder: [name: string, parent: XMediaId | null];
    move: [ids: XMediaId[], folder: XMediaId | null];
}>();

defineSlots<{
    /** Your own filters, in the filters drawer. Write to `query.extra`. */
    filters?: (props: { query: XMediaQuery }) => unknown;
    /** More fields in the details dialog, under Caption. */
    fields?: (props: { file: XMediaFile }) => unknown;
}>();

/** The search, filters, sort and page. With `total`, watch it and fetch from your server. */
const query = defineModel<XMediaQuery>('query', { default: () => defaultQuery() });

const words = computed(() => ({ ...xMediaLabels, ...props.labels }));
const gridColumns = computed(() => props.columns ?? xConfig.components.mediaLibrary?.columns);
const source = useMediaSource(props, emit, query, words);

const view = ref<'grid' | 'list'>('grid');
const selecting = ref(false);
const selected = ref<XMediaId[]>([]);
const detailsOpen = ref(false);
const detailsId = ref<XMediaId | null>(null);
const filtersOpen = ref(false);
const confirming = ref(false);
const deleting = ref(false);
const folderDialog = ref(false);
const folderName = ref('');
const announcement = ref('');
const picker = ref<HTMLInputElement>();

if (query.value.perPage !== props.perPage) {
    query.value = { ...query.value, perPage: props.perPage };
}

onMounted(() => {
    const saved = props.remember ? localStorage.getItem(props.remember) : null;

    if (saved === 'grid' || saved === 'list') {
        view.value = saved;
    }
});

watch(view, (value) => props.remember && localStorage.setItem(props.remember, value));
watch(selecting, (on) => on || (selected.value = []));

const search = computed({
    get: () => query.value.search,
    set: (value: string | number | null) => (query.value = { ...query.value, search: String(value ?? '') }),
});
const filtersOn = computed(() => filterCount(query.value));
const panel = computed(() => props.variant === 'panel');
const sort = computed({
    get: () => query.value.sort,
    set: (value: XMediaSort) => (query.value = { ...query.value, sort: value, page: 1 }),
});
const sortOptions = computed(() => (Object.keys(words.value.sorts) as XMediaSort[]).map((value) => ({ value, label: words.value.sorts[value] })));
const searching = computed(() => Boolean(query.value.search.trim()) || filtersOn.value > 0);
/** The page's own width decides the toolbar, since it may sit in a narrow column. */
const root = ref<HTMLElement>();
const width = ref(1200);
const wide = computed(() => width.value >= 896);
const phone = useMediaQuery('(max-width: 639px)');
const viewOptions = computed(() => [
    { value: 'grid', label: words.value.grid, icon: xIcons.grid, iconOnly: !wide.value },
    { value: 'list', label: words.value.list, icon: xIcons.list, iconOnly: !wide.value },
]);

let observer: ResizeObserver | undefined;

onMounted(() => {
    observer = new ResizeObserver(([entry]) => (width.value = entry?.contentRect.width ?? width.value));
    observer.observe(root.value!);
});
onBeforeUnmount(() => observer?.disconnect());
const chosenFiles = computed(() => source.files.value.filter((file) => selected.value.includes(file.id)));
const inUse = computed(() => chosenFiles.value.filter((file) => file.usages?.length).length);

const dropping = useWindowDrop(
    computed(() => source.can.value.upload),
    (files) => source.upload(files),
);

function onPicked(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files?.length) {
        source.upload(input.files);
    }

    input.value = '';
}

function open(file: XMediaFile): void {
    detailsId.value = file.id;
    detailsOpen.value = true;
}

function clearFilters(): void {
    query.value = { ...query.value, search: '', kinds: [], from: null, to: null, uploadedBy: null, extra: {} };
}

async function removeChosen(): Promise<void> {
    deleting.value = true;

    try {
        await source.remove([...selected.value]);
        selected.value = [];
        confirming.value = false;
    } finally {
        deleting.value = false;
    }
}

// Folders
const ALL = 'x-media-all';
const folderTree = computed<XTreeItem[]>(() => [{ id: ALL, label: words.value.allMedia, icon: xIcons.images }, ...(props.folders ?? [])] as XTreeItem[]);
const folderId = computed<XTreeId | null>({
    get: () => query.value.folder ?? ALL,
    set: (value) => (query.value = { ...query.value, folder: value === ALL || value === null ? null : value }),
});
const counts = computed(() => {
    const map = new Map<XTreeId, number>();
    const walk = (list: XMediaFolder[]) => list.forEach((folder) => (folder.count !== undefined && map.set(folder.id, folder.count), walk(folder.children ?? [])));

    walk(props.folders ?? []);

    return map;
});
const folderLabel = (id: XMediaId | null) => {
    let found = words.value.allMedia;
    const walk = (list: XMediaFolder[]) => list.forEach((folder) => (folder.id === id ? (found = folder.label) : walk(folder.children ?? [])));

    walk(props.folders ?? []);

    return found;
};
const dropFolder = ref<XTreeId | null>(null);

/** The folder row under the pointer. Ids are read back from the page as text, so they are matched to the real ones. */
function folderAt(event: DragEvent): XTreeId | null {
    const row = (event.target as Element | null)?.closest?.('[role="treeitem"]');
    const text = row?.querySelector('[data-media-folder]')?.getAttribute('data-media-folder');
    const ids: XTreeId[] = [ALL];
    const walk = (list: XMediaFolder[]) => list.forEach((folder) => (ids.push(folder.id), walk(folder.children ?? [])));

    walk(props.folders ?? []);

    return ids.find((id) => String(id) === text) ?? null;
}

function onFolderDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes('application/x-media-ids') && source.can.value.move) {
        event.preventDefault();
        dropFolder.value = folderAt(event);
    }
}

async function onFolderDrop(event: DragEvent): Promise<void> {
    const raw = event.dataTransfer?.getData('application/x-media-ids');
    const target = folderAt(event);

    dropFolder.value = null;

    if (!raw || target === null) {
        return;
    }

    event.preventDefault();

    const ids = JSON.parse(raw) as XMediaId[];
    const folder = target === ALL ? null : target;

    await source.move(ids, folder);
    selected.value = [];
    announcement.value = words.value.moved(ids.length, folderLabel(folder));
}

async function createFolder(): Promise<void> {
    if (folderName.value.trim()) {
        await source.createFolder(folderName.value.trim(), query.value.folder);
        folderName.value = '';
        folderDialog.value = false;
    }
}

function clearUploads(): void {
    source.uploads.value.filter((upload) => upload.status === 'done' || upload.status === 'failed').forEach((upload) => source.dismiss(upload.key));
}

const localCount = (draft: XMediaQuery) => (source.local.value ? filterMedia(props.files ?? [], draft).length : null);

defineExpose({
    /** Fetches the first page again, when `library` is used. */
    reload: () => source.fetch(),
    /** Opens the file chooser of the device. */
    upload: () => picker.value?.click(),
});
</script>

<template>
    <div ref="root" :class="cn('x-media-library @container flex flex-col', panel ? 'overflow-hidden rounded-card border border-card-border bg-card' : 'gap-5', props.class)">
        <!-- Toolbar: one row on a wide page, the search under the title on a narrow one. -->
        <div v-if="!selecting" :class="cn('flex flex-wrap items-center gap-3 @4xl:flex-nowrap', panel ? 'border-b border-border p-3 @sm:px-4' : 'rounded-card border border-border bg-card p-3 @sm:px-4')">
            <div v-if="!panel" class="flex min-w-0 flex-1 flex-col @4xl:flex-none @4xl:pr-1">
                <h2 class="truncate text-lg leading-6 font-semibold">{{ words.title }}</h2>
                <span class="text-xs text-muted-foreground tabular-nums">{{ words.files(source.total.value) }}</span>
            </div>
            <div :class="cn(panel ? 'min-w-0 flex-1 @4xl:max-w-80' : 'order-last w-full @4xl:order-none @4xl:w-auto @4xl:flex-1')">
                <XInput v-model="search" type="search" :aria-label="words.search" :placeholder="words.search" />
            </div>
            <div :class="cn('flex shrink-0 flex-wrap items-center gap-2', panel && '@4xl:flex-1')">
                <XButton severity="neutral" scheme="outline" class="relative" :icon="!wide" :aria-label="filtersOn ? `${words.filters} (${filtersOn})` : words.filters" @click="filtersOpen = true">
                    <XIcon name="filter" class="size-4" /><span v-if="wide">{{ words.filters }}</span>
                    <span v-if="filtersOn" :class="cn('rounded-full bg-foreground px-1.5 text-[0.6875rem] leading-[1.1rem] text-background tabular-nums', !wide && 'absolute -top-1.5 -right-1.5')">{{ filtersOn }}</span>
                </XButton>
                <XDropdownMenu v-if="panel" align="start">
                    <template #trigger>
                        <XButton severity="neutral" scheme="ghost" :aria-label="`${words.sort}: ${words.sorts[sort]}`">{{ words.sorts[sort] }}<XIcon name="chevronDown" class="size-4" /></XButton>
                    </template>
                    <XDropdownMenuRadio v-model="sort" :label="words.sort" :options="sortOptions" />
                </XDropdownMenu>
                <span v-if="panel" class="flex-1" />
                <div class="shrink-0"><XSelectButton v-model="view" :options="viewOptions" :aria-label="words.view" /></div>
                <XButton v-if="source.files.value.length" severity="neutral" scheme="outline" @click="selecting = true">{{ words.select }}</XButton>
                <XButton v-if="source.can.value.upload" :class="cn(phone && 'fixed right-4 bottom-4 z-30 rounded-full')" @click="picker?.click()">
                    <XIcon :name="panel ? 'upload' : 'addImage'" class="size-4" />{{ phone ? words.addShort : words.add }}
                </XButton>
            </div>
        </div>
        <div v-else :class="cn('flex flex-wrap items-center gap-3 p-3 sm:px-4', panel ? 'border-b border-border' : 'rounded-card border border-border bg-card')">
            <span class="text-sm font-semibold tabular-nums" aria-live="polite">{{ words.selected(selected.length) }}</span>
            <XButton size="sm" severity="neutral" scheme="ghost" @click="selected = source.files.value.map((file) => file.id)">{{ words.selectAll(source.files.value.length) }}</XButton>
            <span class="flex-1" />
            <XButton severity="neutral" scheme="outline" :disabled="!selected.length" @click="source.download(chosenFiles)"><XIcon name="download" class="size-4" />{{ words.download }}</XButton>
            <XButton v-if="source.can.value.remove" severity="danger" scheme="outline" :disabled="!selected.length" @click="confirming = true"><XIcon name="delete" class="size-4" />{{ words.delete }}</XButton>
            <XButton severity="secondary" @click="selecting = false">{{ words.done }}</XButton>
        </div>

        <div :class="cn('flex min-w-0 gap-6', panel && 'p-4 @sm:p-4.5')">
            <!-- Folders -->
            <aside v-if="folders" class="hidden w-56 shrink-0 flex-col gap-2 @3xl:flex" @dragover="onFolderDragOver" @dragleave="dropFolder = null" @drop="onFolderDrop">
                <div class="flex items-center justify-between pl-2">
                    <h3 class="text-sm font-semibold">{{ words.folders }}</h3>
                    <XButton v-if="source.can.value.createFolder" icon size="sm" severity="neutral" scheme="ghost" :aria-label="words.newFolder" @click="folderDialog = true"><XIcon name="plus" class="size-4" /></XButton>
                </div>
                <XTreeView v-model="folderId" :items="folderTree" :label="words.folders">
                    <template #end="{ item }">
                        <span :data-media-folder="item.id" :class="cn('ml-auto text-xs text-muted-foreground tabular-nums', dropFolder === item.id && 'text-foreground')">
                            {{ item.id === ALL ? '' : (counts.get(item.id) ?? '') }}
                        </span>
                    </template>
                </XTreeView>
            </aside>

            <div class="flex min-w-0 flex-1 flex-col gap-5">
                <div v-if="source.loading.value && !source.files.value.length" :class="cn('grid gap-x-4 gap-y-5', gridColumns ? columnClass : 'grid-cols-[repeat(auto-fill,minmax(min(9.5rem,calc(50%-0.5rem)),1fr))]')" :style="gridColumns ? columnStyle(gridColumns) : undefined" aria-busy="true">
                    <span v-for="tile in 12" :key="tile" class="flex flex-col gap-2"><span class="aspect-square animate-pulse rounded-lg bg-muted" /><span class="h-3.5 w-2/3 animate-pulse rounded bg-muted" /></span>
                </div>
                <XEmptyState v-else-if="source.failed.value" variant="panel" :icon="xIcons.error" :title="words.saveFailed" :description="words.failed">
                    <template #action><XButton severity="neutral" scheme="outline" @click="source.fetch()">{{ words.retry }}</XButton></template>
                </XEmptyState>
                <XEmptyState v-else-if="!source.files.value.length && !source.uploads.value.some((upload) => upload.status !== 'done')" variant="panel" :icon="searching ? xIcons.noResults : xIcons.images" :title="searching ? words.noMatchTitle : words.emptyTitle" :description="searching ? words.noMatchText : words.emptyText">
                    <template #action>
                        <XButton v-if="searching" severity="neutral" scheme="outline" @click="clearFilters">{{ words.clearFilters }}</XButton>
                        <XButton v-else-if="source.can.value.upload" @click="picker?.click()"><XIcon name="addImage" class="size-4" />{{ words.add }}</XButton>
                    </template>
                </XEmptyState>
                <XMediaGrid
                    v-else
                    v-model:selected="selected"
                    :files="source.files.value"
                    :uploads="source.uploads.value"
                    :view="view"
                    :selecting="selecting"
                    :draggable="Boolean(folders) && source.can.value.move"
                    :columns="gridColumns"
                    :labels="words"
                    :label="words.title"
                    @open="open"
                    @retry="source.retry"
                    @dismiss="source.dismiss"
                />

                <div v-if="source.files.value.length && source.total.value > source.files.value.length" class="flex items-center justify-center gap-4">
                    <span class="text-xs text-muted-foreground tabular-nums">{{ words.showing(source.files.value.length, source.total.value) }}</span>
                    <XButton severity="neutral" scheme="outline" :loading="source.loading.value" @click="source.loadMore()">{{ words.loadMore }}</XButton>
                </div>
            </div>
        </div>

        <div v-if="panel" class="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border px-4 py-3 text-[0.8125rem] text-muted-foreground @sm:px-4.5">
            <span class="tabular-nums">{{ words.files(source.total.value) }}<template v-if="totalSize !== undefined"> · {{ formatFileSize(totalSize) }}</template></span>
            <span v-if="source.can.value.upload" class="flex items-center gap-1.5 @2xl:ms-auto"><XIcon name="upload" class="size-4 shrink-0" />{{ words.dropHint }}</span>
        </div>

        <input ref="picker" type="file" multiple :accept="accept" class="sr-only" tabindex="-1" aria-hidden="true" @change="onPicked" />
        <span class="sr-only" aria-live="polite">{{ announcement }}</span>

        <!-- Files dragged over the window -->
        <div v-if="dropping" class="pointer-events-none fixed inset-3 z-40 flex items-center justify-center rounded-card border-2 border-dashed border-primary bg-background/85">
            <span class="flex flex-col items-center gap-2 text-center">
                <XIcon tone name="upload" class="size-8" />
                <span class="text-lg font-semibold">{{ words.dropTitle }}</span>
                <span class="text-sm text-muted-foreground">{{ words.dropText(maxSize ? `${maxSize} MB each at most` : '') }}</span>
            </span>
        </div>

        <XUploadDock :uploads="source.uploads.value" :labels="words" class="max-sm:bottom-20" @retry="source.retry" @dismiss="source.dismiss" @clear="clearUploads" />

        <XMediaDetails
            v-model:open="detailsOpen"
            v-model:id="detailsId"
            :files="source.files.value"
            :total="source.total.value"
            :labels="words"
            :ratios="ratios"
            :actions="{
                update: source.can.value.update ? source.update : undefined,
                remove: source.can.value.remove ? source.remove : undefined,
                replace: source.can.value.replace ? source.replace : undefined,
                restore: source.can.value.restore ? source.restore : undefined,
                download: source.download,
            }"
        >
            <template v-if="$slots.fields" #fields="{ file }"><slot name="fields" :file="file" /></template>
        </XMediaDetails>

        <XMediaFilters v-model:open="filtersOpen" v-model:query="query" :labels="words" :kinds="kinds" :people="source.people.value" :count="localCount">
            <template v-if="$slots.filters" #default="{ query: draft }"><slot name="filters" :query="draft" /></template>
        </XMediaFilters>

        <XConfirmDialog
            v-model:open="confirming"
            :title="words.deleteSeveral(selected.length)"
            :description="inUse ? words.deleteSeveralInUse(inUse) : words.deleteText"
            :confirm-label="words.deleteFiles(selected.length)"
            :cancel-label="words.cancel"
            :confirm-phrase="inUse ? words.deletePhrase : undefined"
            :loading="deleting"
            @confirm="removeChosen"
        />

        <XDialog v-model:open="folderDialog" :title="words.newFolder" size="sm">
            <form id="x-media-new-folder" @submit.prevent="createFolder"><XInput v-model="folderName" :label="words.folderName" required autofocus /></form>
            <template #footer>
                <XButton severity="secondary" @click="folderDialog = false">{{ words.cancel }}</XButton>
                <XButton type="submit" form="x-media-new-folder">{{ words.create }}</XButton>
            </template>
        </XDialog>
    </div>
</template>
