<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { computed, ref, shallowRef, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XEmptyState } from '@/components/x/empty-state';
import { XInput } from '@/components/x/input';
import { focusClass } from '@/components/x/lib/control';
import { xIcons } from '@/components/x/lib/icons';
import { backdropClass } from '@/components/x/lib/overlay';
import { useMediaQuery } from '@/components/x/lib/media';
import { cn } from '@/components/x/lib/utils';
import { XLoader } from '@/components/x/loaders';
import { XSelectButton } from '@/components/x/select-button';
import { XTextarea } from '@/components/x/textarea';
import { useWindowDrop } from './drop';
import { xMediaLabels } from './labels';
import { acceptsMedia, defaultQuery, describeMedia, filterCount, filterMedia, formatMediaDate, mediaKind, unwrap, xMediaKinds } from './media';
import { useMediaSource, type XMediaSourceProps } from './source';
import type { XMediaColumns, XMediaFields, XMediaFile, XMediaId, XMediaKind, XMediaQuery, XMediaStockPage, XMediaStockPhoto } from './types';
import XMediaDetails from './XMediaDetails.vue';
import XMediaFilters from './XMediaFilters.vue';
import XMediaGrid from './XMediaGrid.vue';
import XMediaThumb from './XMediaThumb.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<
        XMediaSourceProps & {
            /** Says what is being chosen. Worked out from `accept` when left out. */
            title?: string;
            /** Most files that can be chosen. 1 picks with one click, such as for a logo. */
            max?: number;
            /** Files already chosen, such as the photos already in a Media picker. They show faded. */
            exclude?: XMediaId[];
            /** More places to choose from. Each needs its function in `library`: fromUrl or stock. */
            sources?: ('url' | 'stock')[];
            /** The kinds of file the Type filter offers. */
            kinds?: XMediaKind[];
            perPage?: number;
            ratios?: string[];
            /** A set number of grid columns, such as 4 or { base: 2, md: 5 }. Without it, as many tiles fit as the width allows. */
            columns?: XMediaColumns;
        }
    >(),
    {
        exclude: () => [],
        sources: () => [],
        kinds: () => xMediaKinds,
        perPage: xConfig.components.mediaLibrary?.perPage ?? 24,
        maxSize: xConfig.components.mediaLibrary?.maxSize,
        ratios: () => xConfig.components.mediaLibrary?.ratios ?? ['free', '1:1', '4:3', '16:9', '3:2'],
    },
);

const emit = defineEmits<{
    /** The chosen files, in the order they were picked. */
    pick: [files: XMediaFile[]];
    upload: [files: File[], folder: XMediaId | null];
    update: [id: XMediaId, fields: XMediaFields];
    remove: [ids: XMediaId[]];
    replace: [id: XMediaId, file: File, options: { edited: boolean }];
    restore: [id: XMediaId];
    download: [files: XMediaFile[]];
    loadMore: [page: number];
    createFolder: [name: string, parent: XMediaId | null];
    move: [ids: XMediaId[], folder: XMediaId | null];
}>();

defineSlots<{ filters?: (props: { query: XMediaQuery }) => unknown; fields?: (props: { file: XMediaFile }) => unknown }>();

const query = defineModel<XMediaQuery>('query', { default: () => defaultQuery() });

const words = computed(() => ({ ...xMediaLabels, ...props.labels }));
const source = useMediaSource(props, emit, query, words);

type Tab = 'upload' | 'library' | 'url' | 'stock';

const tab = ref<Tab>('library');
/** Without room for the details panel, each tile gets a button that opens the details. */
const narrow = useMediaQuery('(max-width: 767px)');
const search = computed({
    get: () => query.value.search,
    set: (value: string | number | null) => (query.value = { ...query.value, search: String(value ?? '') }),
});
const selected = ref<XMediaId[]>([]);
/** Chosen files by id, so they stay chosen when a search hides them. */
const chosen = shallowRef(new Map<XMediaId, XMediaFile>());
const activeId = ref<XMediaId | null>(null);
const filtersOpen = ref(false);
const detailsOpen = ref(false);
const detailsId = ref<XMediaId | null>(null);
const picker = ref<HTMLInputElement>();
const alt = ref('');

const images = computed(() => (props.accept ?? '').split(',').every((rule) => rule.trim().startsWith('image/')) && Boolean(props.accept));
const heading = computed(() => props.title ?? (images.value ? words.value.chooseImages : words.value.chooseTitle));
const single = computed(() => props.max === 1);
const room = computed(() => (props.max ? Math.max(0, props.max - selected.value.length) : Infinity));
const tabs = computed(() =>
    [
        source.can.value.upload && { value: 'upload', label: words.value.sourceUpload },
        { value: 'library', label: words.value.sourceLibrary },
        props.sources.includes('url') && source.can.value.fromUrl && { value: 'url', label: words.value.sourceUrl },
        props.sources.includes('stock') && source.can.value.stock && { value: 'stock', label: words.value.sourceStock },
    ].filter((item): item is { value: Tab; label: string } => Boolean(item)),
);
const picked = computed(() => selected.value.map((id) => chosen.value.get(id)).filter((file): file is XMediaFile => Boolean(file)));
const active = computed(() => source.files.value.find((file) => file.id === activeId.value) ?? chosen.value.get(activeId.value!) ?? null);
const filtersOn = computed(() => filterCount(query.value));
const acceptText = computed(() => {
    const names: Record<string, string> = { 'image/*': words.value.kindsPlural.image, 'video/*': words.value.kindsPlural.video, 'audio/*': words.value.kindsPlural.audio };
    const kinds = (props.accept ?? '').split(',').map((rule) => rule.trim()).filter(Boolean).map((rule) => names[rule] ?? rule.replace(/^\./, '').toUpperCase());

    return words.value.uploadHint(kinds.join(', '), props.maxSize ? `${props.maxSize} MB` : '');
});

// Only files that fit are listed, and the server is told so through the query.
if (props.accept && query.value.accept !== props.accept) {
    query.value = { ...query.value, accept: props.accept, perPage: props.perPage };
}

watch(open, (isOpen) => {
    if (isOpen) {
        selected.value = [];
        chosen.value = new Map();
        activeId.value = null;
        tab.value = 'library';
        urlText.value = '';
        urlError.value = '';
    }
});

// Keep the file objects of every choice.
watch(selected, (ids) => {
    const next = new Map(chosen.value);

    ids.forEach((id) => !next.has(id) && next.set(id, source.files.value.find((file) => file.id === id)!));
    [...next.keys()].forEach((id) => !ids.includes(id) && next.delete(id));
    chosen.value = next;
});

watch(active, (file) => (alt.value = file?.alt ?? ''));

/** Adds a file to the choice, when there is room. */
function choose(file: XMediaFile): void {
    chosen.value = new Map(chosen.value).set(file.id, file);

    if (single.value) {
        selected.value = [file.id];
    } else if (!selected.value.includes(file.id) && room.value > 0) {
        selected.value = [...selected.value, file.id];
    }

    activeId.value = file.id;
}

// Uploads started here are ticked once they finish.
const mine = new Set<string>();

function upload(files: File[] | FileList): void {
    source.upload(files).forEach((item) => mine.add(item.key));
    tab.value = 'library';
}

watch(
    () => source.uploads.value.map((item) => `${item.key}:${item.status}`).join(),
    () => {
        for (const item of source.uploads.value) {
            if (item.status === 'done' && item.result && mine.has(item.key) && (!props.accept || acceptsMedia(item.result, props.accept))) {
                mine.delete(item.key);
                choose(item.result);
            }
        }
    },
);

const dropping = useWindowDrop(
    computed(() => open.value && source.can.value.upload),
    (files) => upload(files),
);

function onPicked(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files?.length) {
        upload(input.files);
    }

    input.value = '';
}

function confirm(): void {
    if (picked.value.length) {
        emit('pick', picked.value);
        open.value = false;
    }
}

function showDetails(file: XMediaFile): void {
    detailsId.value = file.id;
    detailsOpen.value = true;
}

async function saveAlt(): Promise<void> {
    if (active.value && source.can.value.update && alt.value !== (active.value.alt ?? '')) {
        await source.update(active.value.id, { alt: alt.value });
    }
}

// From a URL
const urlText = ref('');
const urlBusy = ref(false);
const urlError = ref('');
const urlFile = ref<XMediaFile | null>(null);

async function addUrl(): Promise<void> {
    if (!urlText.value.trim()) {
        return;
    }

    urlBusy.value = true;
    urlError.value = '';

    try {
        urlFile.value = await source.fromUrl(urlText.value.trim());
        choose(urlFile.value);
        urlText.value = '';
    } catch {
        urlError.value = words.value.urlFailed;
    } finally {
        urlBusy.value = false;
    }
}

// Stock photos
const stockText = ref('');
const stockBusy = ref(false);
const stockResults = ref<XMediaStockPhoto[]>([]);
const stockTotal = ref(0);
const stockPage = ref(1);
/** The words of the last search, so the empty message names them. */
const stockSearched = ref('');
const stockFailed = ref(false);
/** True while the next page loads, rather than a new search. */
const stockMore = ref(false);
const saving = ref<XMediaId | null>(null);
const creditLink = 'underline-offset-2 hover:text-foreground hover:underline';

async function searchStock(page = 1): Promise<void> {
    const text = page === 1 ? stockText.value.trim() : stockSearched.value;

    if (!text || !props.library?.stock) {
        return;
    }

    stockBusy.value = true;
    stockMore.value = page > 1;
    stockFailed.value = false;

    try {
        const found = await unwrap<XMediaStockPhoto[] | XMediaStockPage>(props.library.stock.search(text, page));
        const results = Array.isArray(found) ? found : (found?.results ?? []);

        stockResults.value = page === 1 ? results : [...stockResults.value, ...results];
        stockTotal.value = Array.isArray(found) ? results.length : (found?.total ?? stockResults.value.length);
        stockPage.value = page;
        stockSearched.value = text;
    } catch {
        stockFailed.value = true;
    } finally {
        stockBusy.value = false;
    }
}

async function saveStock(photo: XMediaStockPhoto): Promise<void> {
    saving.value = photo.id;

    try {
        choose(await source.fromStock(photo));
    } finally {
        saving.value = null;
    }
}

const localCount = (draft: XMediaQuery) => (source.local.value ? filterMedia(props.files ?? [], draft).length : null);

// For the filters and details beside the dialog: some vue-tsc 3.3 releases misread `source` there.
const { files: sourceFiles, total: sourceTotal, people } = source;
const detailsActions = computed(() => ({
    update: source.can.value.update ? source.update : undefined,
    replace: source.can.value.replace ? source.replace : undefined,
    restore: source.can.value.restore ? source.restore : undefined,
    download: source.download,
}));
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                :aria-describedby="undefined"
                class="x-media-chooser fixed inset-0 z-50 flex flex-col overflow-hidden bg-card text-card-foreground outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none sm:inset-6 sm:rounded-card sm:border sm:border-border"
            >
                <header class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border py-2.5 pr-2.5 pl-5">
                    <DialogTitle class="min-w-0 flex-1 truncate text-base font-semibold">{{ heading }}</DialogTitle>
                    <div v-if="tabs.length > 1" class="order-last w-full sm:order-none sm:w-auto">
                        <XSelectButton v-model="tab" :options="tabs" size="sm" :aria-label="words.source" :block="narrow" />
                    </div>
                    <DialogClose as-child>
                        <XButton icon severity="neutral" scheme="ghost" :aria-label="words.close"><XIcon name="close" class="size-4" /></XButton>
                    </DialogClose>
                </header>

                <div class="relative flex min-h-0 flex-1">
                    <!-- Upload -->
                    <div v-if="tab === 'upload'" class="flex flex-1 p-4 sm:p-6">
                        <div class="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border-strong p-6 text-center">
                            <XIcon tone name="upload" class="size-7 text-muted-foreground" />
                            <span class="text-lg font-semibold">{{ words.dropFiles }}</span>
                            <span class="text-sm text-muted-foreground">{{ words.or }}</span>
                            <XButton @click="picker?.click()">{{ words.selectFiles }}</XButton>
                            <span v-if="acceptText" class="text-xs text-muted-foreground">{{ acceptText }}</span>
                        </div>
                    </div>

                    <!-- Library -->
                    <template v-else-if="tab === 'library'">
                        <div class="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-5">
                            <div class="flex gap-2">
                                <XInput v-model="search" type="search" :aria-label="words.search" :placeholder="words.search" class="min-w-0 flex-1" />
                                <XButton severity="neutral" scheme="outline" :aria-label="words.filters" @click="filtersOpen = true">
                                    <XIcon name="filter" class="size-4" /><span class="max-sm:sr-only">{{ words.filters }}</span>
                                    <span v-if="filtersOn" class="rounded-full bg-foreground px-1.5 text-[0.6875rem] leading-[1.1rem] text-background tabular-nums">{{ filtersOn }}</span>
                                </XButton>
                            </div>
                            <div v-if="source.loading.value && !source.files.value.length" class="flex flex-1 items-center justify-center"><XLoader :label="words.sourceLibrary" size="lg" /></div>
                            <XEmptyState
                                v-else-if="!source.files.value.length && !source.uploads.value.some((item) => item.status !== 'done')"
                                variant="fill"
                                :icon="query.search || filtersOn ? xIcons.noResults : xIcons.images"
                                :title="query.search || filtersOn ? words.noMatchTitle : words.emptyTitle"
                                :description="query.search || filtersOn ? words.noMatchText : words.emptyText"
                            />
                            <XMediaGrid
                                v-else
                                v-model:selected="selected"
                                :files="source.files.value"
                                :uploads="source.uploads.value"
                                selecting
                                dense
                                :single="single"
                                :max="max"
                                :unavailable="exclude"
                                :active="activeId"
                                :info-button="narrow"
                                :columns="columns"
                                :labels="words"
                                :label="heading"
                                @focus-file="activeId = $event.id"
                                @enter="confirm"
                                @info="showDetails"
                                @retry="source.retry"
                                @dismiss="source.dismiss"
                            />
                            <div v-if="source.canLoadMore.value && source.files.value.length" class="flex items-center justify-center gap-4 pb-2">
                                <span class="text-xs text-muted-foreground tabular-nums">{{ words.showing(source.files.value.length, source.total.value) }}</span>
                                <XButton size="sm" severity="neutral" scheme="outline" :loading="source.loading.value" @click="source.loadMore()">{{ words.loadMore }}</XButton>
                            </div>
                        </div>
                        <aside class="hidden w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-border p-5 md:flex">
                            <h3 class="text-sm font-semibold">{{ words.details }}</h3>
                            <template v-if="active">
                                <span class="block aspect-[3/2] overflow-hidden rounded-lg"><XMediaThumb :file="active" /></span>
                                <div class="flex flex-col gap-0.5">
                                    <span class="text-sm font-semibold break-words">{{ active.name }}</span>
                                    <span class="text-xs text-muted-foreground">{{ [describeMedia(active, words.kinds), formatMediaDate(active.createdAt)].filter(Boolean).join(' · ') }}</span>
                                </div>
                                <XTextarea v-if="mediaKind(active) === 'image' && source.can.value.update" v-model="alt" :label="words.alt" :rows="2" autosize @blur="saveAlt" />
                                <button type="button" :class="cn('w-fit text-left text-sm underline underline-offset-3 hover:text-muted-foreground', focusClass)" @click="showDetails(active)">{{ words.openDetails }}</button>
                            </template>
                        </aside>
                    </template>

                    <!-- From a URL -->
                    <form v-else-if="tab === 'url'" class="flex max-w-2xl flex-1 flex-col gap-3 p-5" @submit.prevent="addUrl">
                        <div class="flex items-end gap-2">
                            <XInput v-model="urlText" type="url" :label="words.urlLabel" placeholder="https://" :error="urlError || undefined" class="min-w-0 flex-1" />
                            <XButton type="submit" :loading="urlBusy">{{ words.urlAdd }}</XButton>
                        </div>
                        <p class="text-xs text-muted-foreground">{{ words.urlHint }}</p>
                        <div v-if="urlFile" class="flex items-center gap-3 rounded-lg border border-border p-2.5">
                            <span class="size-16 shrink-0 overflow-hidden rounded-md"><XMediaThumb :file="urlFile" /></span>
                            <span class="flex min-w-0 flex-col gap-0.5">
                                <span class="truncate text-sm font-medium">{{ urlFile.name }}</span>
                                <span class="text-xs text-muted-foreground">{{ describeMedia(urlFile, words.kinds) }}</span>
                            </span>
                        </div>
                    </form>

                    <!-- Stock photos -->
                    <div v-else-if="tab === 'stock'" class="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-5">
                        <form class="flex gap-2" @submit.prevent="searchStock()">
                            <XInput v-model="stockText" type="search" :aria-label="words.stockSearch" :placeholder="words.stockSearch" class="min-w-0 flex-1" />
                            <XButton type="submit" severity="neutral" scheme="outline" :loading="stockBusy && !stockMore" :aria-label="words.stockSearch"><XIcon name="search" class="size-4" /></XButton>
                        </form>
                        <p v-if="stockFailed" class="text-sm text-destructive" role="alert">{{ words.stockFailed }}</p>
                        <template v-else-if="stockResults.length">
                            <p class="text-xs text-muted-foreground" aria-live="polite">{{ words.stockCount(stockTotal) }}</p>
                            <ul class="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,calc(50%-0.375rem)),1fr))] gap-3">
                                <li v-for="photo in stockResults" :key="photo.id" class="flex min-w-0 flex-col gap-1">
                                    <button type="button" :class="cn('relative block aspect-square overflow-hidden rounded-lg bg-muted', focusClass)" :aria-label="photo.alt ?? photo.name ?? String(photo.id)" :disabled="saving !== null" @click="saveStock(photo)">
                                        <img :src="photo.thumbUrl ?? photo.url" alt="" loading="lazy" class="size-full object-cover" />
                                        <span v-if="saving === photo.id" class="absolute inset-0 flex items-center justify-center bg-card/70"><XLoader :label="words.saving" /></span>
                                    </button>
                                    <span v-if="photo.author" class="line-clamp-2 text-[0.6875rem] text-muted-foreground">
                                        {{ words.photoBy }} <component :is="photo.author.url ? 'a' : 'span'" :href="photo.author.url" target="_blank" rel="noopener" :class="creditLink">{{ photo.author.name }}</component><template v-if="photo.site">{{ ` ${words.photoOn} ` }}<component :is="photo.site.url ? 'a' : 'span'" :href="photo.site.url" target="_blank" rel="noopener" :class="creditLink">{{ photo.site.name }}</component></template>
                                    </span>
                                    <span v-else-if="photo.credit" class="line-clamp-2 text-[0.6875rem] text-muted-foreground">{{ photo.credit }}</span>
                                </li>
                            </ul>
                            <XButton v-if="stockTotal > stockResults.length" severity="neutral" scheme="outline" class="self-center" :loading="stockBusy && stockMore" @click="searchStock(stockPage + 1)">{{ words.loadMore }}</XButton>
                        </template>
                        <p v-else-if="stockSearched" class="text-sm text-muted-foreground" role="status">{{ words.stockNone(stockSearched) }}</p>
                        <p v-else class="text-sm text-muted-foreground">{{ words.stockEmpty }}</p>
                        <p class="text-xs text-muted-foreground">{{ words.stockHint }}</p>
                    </div>

                    <!-- Files dragged over the window -->
                    <div v-if="dropping" class="pointer-events-none absolute inset-3 z-10 flex items-center justify-center rounded-xl border-2 border-dashed border-primary bg-card/90">
                        <span class="flex flex-col items-center gap-2"><XIcon tone name="upload" class="size-8" /><span class="text-lg font-semibold">{{ words.dropTitle }}</span></span>
                    </div>
                </div>

                <footer class="flex flex-wrap items-center gap-3 border-t border-border bg-muted/40 px-4 py-3 sm:px-5">
                    <div v-if="picked.length" class="flex items-center -space-x-2 sm:space-x-2" aria-hidden="true">
                        <span v-for="file in picked.slice(0, 5)" :key="file.id" class="size-10 overflow-hidden rounded-lg ring-2 ring-card sm:ring-0"><XMediaThumb compact :file="file" /></span>
                    </div>
                    <span class="text-sm" aria-live="polite">
                        <b class="font-semibold">{{ words.chosen(picked.length) }}</b>
                        <span v-if="max && max > 1" class="text-muted-foreground"> · {{ room ? words.moreFit(room) : words.noMoreFit }}</span>
                    </span>
                    <XButton v-if="picked.length" size="sm" severity="neutral" scheme="ghost" @click="selected = []">{{ words.clear }}</XButton>
                    <span class="flex-1 max-sm:h-0 max-sm:basis-full" />
                    <DialogClose as-child><XButton severity="secondary" class="max-sm:hidden">{{ words.cancel }}</XButton></DialogClose>
                    <XButton :disabled="!picked.length" class="max-sm:-mt-3 max-sm:flex-1" @click="confirm">{{ single ? words.useThis(images) : words.addChosen(picked.length, images) }}</XButton>
                </footer>

                <input ref="picker" type="file" :multiple="!single" :accept="accept" class="sr-only" tabindex="-1" aria-hidden="true" @change="onPicked" />
            </DialogContent>
        </DialogPortal>
    </DialogRoot>

    <XMediaFilters v-model:open="filtersOpen" v-model:query="query" :labels="words" :kinds="kinds" :people="people" :count="localCount">
        <template v-if="$slots.filters" #default="{ query: draft }"><slot name="filters" :query="draft" /></template>
    </XMediaFilters>
    <XMediaDetails
        v-model:open="detailsOpen"
        v-model:id="detailsId"
        :files="sourceFiles"
        :total="sourceTotal"
        :labels="words"
        :ratios="ratios"
        :actions="detailsActions"
    >
        <template v-if="$slots.fields" #fields="{ file }"><slot name="fields" :file="file" /></template>
    </XMediaDetails>
</template>
