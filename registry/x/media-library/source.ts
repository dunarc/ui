import { computed, getCurrentInstance, ref, shallowRef, watch, type Ref } from 'vue';
import { xMediaLabels } from './labels';
import { checkFile, filterMedia, mediaKind, personName, unwrap, unwrapPage } from './media';
import { useMediaUploads } from './uploads';
import type { XMediaFields, XMediaFile, XMediaId, XMediaLibraryAdapter, XMediaQuery, XMediaStockPhoto, XMediaUpload } from './types';

/** Props shared by the page and the chooser: where the files come from. */
export type XMediaSourceProps = {
    /** From defineMediaLibrary(). The component then lists, pages and uploads by itself. */
    library?: XMediaLibraryAdapter;
    /** The files, when you pass them yourself, such as from Inertia. */
    files?: XMediaFile[];
    /** Every file on the server. Give it when the server pages the list: search, filters and sort then come to you through `v-model:query`. Without it, they run in the browser. */
    total?: number;
    /** Uploads to show on tiles and in the dock, from useMediaUploads(). */
    uploading?: XMediaUpload[];
    /** Such as image/* or .pdf,.docx. Checked before anything is sent. */
    accept?: string;
    /** Largest file, in megabytes. */
    maxSize?: number;
    labels?: Partial<typeof xMediaLabels>;
};

export type XMediaSourceEmit = {
    (event: 'upload', files: File[], folder: XMediaId | null): void;
    (event: 'update', id: XMediaId, fields: XMediaFields): void;
    (event: 'remove', ids: XMediaId[]): void;
    (event: 'replace', id: XMediaId, file: File, options: { edited: boolean }): void;
    (event: 'restore', id: XMediaId): void;
    (event: 'download', files: XMediaFile[]): void;
    (event: 'loadMore', page: number): void;
    (event: 'createFolder', name: string, parent: XMediaId | null): void;
    (event: 'move', ids: XMediaId[], folder: XMediaId | null): void;
};

/** Downloads one file through a link, so the browser keeps the page. */
export function downloadFile(file: XMediaFile): void {
    const link = document.createElement('a');

    link.href = file.url;
    link.download = file.name;
    link.rel = 'noopener';
    document.body.append(link);
    link.click();
    link.remove();
}

/** The files, the uploads and every change, whether they go through `library` or through props and events. */
export function useMediaSource(props: XMediaSourceProps, emit: XMediaSourceEmit, query: Ref<XMediaQuery>, labels: Ref<typeof xMediaLabels>) {
    const instance = getCurrentInstance();
    const listens = (event: string) => Boolean(instance?.vnode.props?.[`on${event[0]!.toUpperCase()}${event.slice(1)}`]);

    const adapter = computed(() => props.library);
    /** Everything is here, so search and filters run in the browser. */
    const local = computed(() => !adapter.value && props.total === undefined);

    const loaded = shallowRef<XMediaFile[]>([]);
    const serverTotal = ref(0);
    const loading = ref(false);
    const failed = ref(false);
    let request = 0;

    async function fetch(append = false): Promise<void> {
        const library = adapter.value;

        if (!library) {
            return;
        }

        const current = ++request;

        loading.value = true;
        failed.value = false;

        try {
            const page = await unwrapPage(library.list({ ...query.value, extra: { ...query.value.extra } }));

            if (current === request) {
                const known = new Set(append ? loaded.value.map((file) => file.id) : []);

                loaded.value = append ? [...loaded.value, ...page.files.filter((file) => !known.has(file.id))] : page.files;
                serverTotal.value = page.total;
            }
        } catch {
            if (current === request) {
                failed.value = true;
            }
        } finally {
            if (current === request) {
                loading.value = false;
            }
        }
    }

    const filtered = computed(() => (local.value ? filterMedia(props.files ?? [], query.value) : []));
    const files = computed(() => (adapter.value ? loaded.value : local.value ? filtered.value.slice(0, query.value.page * query.value.perPage) : (props.files ?? [])));
    const total = computed(() => (adapter.value ? serverTotal.value : local.value ? filtered.value.length : (props.total ?? 0)));
    const canLoadMore = computed(() => files.value.length < total.value);

    // Search waits for a pause in typing. Everything else asks again at once.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const filterKey = computed(() => JSON.stringify({ ...query.value, page: 0 }));

    watch(filterKey, (next, previous) => {
        const searchOnly = JSON.parse(next).search !== JSON.parse(previous).search;

        query.value = { ...query.value, page: 1 };
        clearTimeout(timer);

        if (adapter.value) {
            timer = setTimeout(() => void fetch(), searchOnly ? 250 : 0);
        }
    });
    watch(adapter, () => void fetch(), { immediate: true });

    function loadMore(): void {
        query.value = { ...query.value, page: query.value.page + 1 };

        if (adapter.value) {
            void fetch(true);
        } else if (!local.value) {
            emit('loadMore', query.value.page);
        }
    }

    /** Puts a changed file in place, or at the front when it is new. */
    function keep(file: XMediaFile): void {
        const found = loaded.value.some((item) => item.id === file.id);

        loaded.value = found ? loaded.value.map((item) => (item.id === file.id ? file : item)) : [file, ...loaded.value];

        if (!found) {
            serverTotal.value += 1;
        }
    }

    const queue = useMediaUploads({
        upload: (file, options) => adapter.value!.upload!(file, options),
        get accept() {
            return props.accept;
        },
        get maxSize() {
            return props.maxSize;
        },
        get labels() {
            return labels.value;
        },
        onDone: keep,
    });

    /** Files turned away before an upload you handle yourself. */
    const rejected = ref<XMediaUpload[]>([]);
    const uploads = computed(() => (adapter.value ? queue.items.value : [...rejected.value, ...(props.uploading ?? [])]));

    function upload(list: File[] | FileList, folder: XMediaId | null = query.value.folder): XMediaUpload[] {
        if (adapter.value?.upload) {
            return queue.add(list, folder);
        }

        const files = Array.from(list);
        const turnedAway = files.flatMap((file): XMediaUpload[] => {
            const error = checkFile(file, props, { type: labels.value.wrongType, size: labels.value.tooLarge });

            return error ? [{ key: `${file.name}:${Math.random()}`, file, name: file.name, kind: mediaKind(file), preview: null, progress: 0, status: 'failed', error, refused: true }] : [];
        });
        const accepted = files.filter((file) => !turnedAway.some((item) => item.file === file));

        rejected.value = [...turnedAway, ...rejected.value];

        if (accepted.length) {
            emit('upload', accepted, folder);
        }

        return turnedAway;
    }

    function retry(key: string): void {
        queue.retry(key);
    }

    function dismiss(key: string): void {
        queue.dismiss(key);
        rejected.value = rejected.value.filter((item) => item.key !== key);
    }

    async function update(id: XMediaId, fields: XMediaFields): Promise<void> {
        if (adapter.value?.update) {
            const saved = await unwrap<XMediaFile | undefined>(adapter.value.update(id, fields));
            const current = loaded.value.find((file) => file.id === id);

            if (current) {
                keep(saved && typeof saved === 'object' && 'id' in saved ? saved : { ...current, ...fields });
            }
        } else {
            emit('update', id, fields);
        }
    }

    async function remove(ids: XMediaId[]): Promise<void> {
        if (adapter.value?.remove) {
            await unwrap(adapter.value.remove(ids));
            loaded.value = loaded.value.filter((file) => !ids.includes(file.id));
            serverTotal.value = Math.max(0, serverTotal.value - ids.length);
        } else {
            emit('remove', ids);
        }
    }

    async function replace(id: XMediaId, file: File, edited: boolean): Promise<void> {
        if (adapter.value?.replace) {
            keep(await unwrap<XMediaFile>(adapter.value.replace(id, file, { edited, progress: () => {} })));
        } else {
            emit('replace', id, file, { edited });
        }
    }

    async function restore(id: XMediaId): Promise<void> {
        if (adapter.value?.restore) {
            keep(await unwrap<XMediaFile>(adapter.value.restore(id)));
        } else {
            emit('restore', id);
        }
    }

    function download(list: XMediaFile[]): void {
        if (list.length > 1 && adapter.value?.download) {
            void adapter.value.download(list.map((file) => file.id));
        } else if (list.length > 1 && listens('download')) {
            emit('download', list);
        } else {
            list.forEach(downloadFile);
        }
    }

    /** Adds a file the server fetched from a link, or a saved stock photo. */
    async function addFrom(work: unknown): Promise<XMediaFile> {
        const file = await unwrap<XMediaFile>(work);

        if (adapter.value) {
            keep(file);
        }

        return file;
    }

    async function createFolder(name: string, parent: XMediaId | null): Promise<void> {
        if (adapter.value?.createFolder) {
            await unwrap(adapter.value.createFolder(name, parent));
        } else {
            emit('createFolder', name, parent);
        }
    }

    async function move(ids: XMediaId[], folder: XMediaId | null): Promise<void> {
        if (adapter.value?.move) {
            await unwrap(adapter.value.move(ids, folder));
            // Files that left the folder on show drop out of it.
            void fetch();
        } else {
            emit('move', ids, folder);
        }
    }

    const fromUrl = (url: string) => addFrom(adapter.value!.fromUrl!(url));
    const fromStock = (photo: XMediaStockPhoto) => addFrom(adapter.value!.stock!.save(photo));

    /** What this library can do: through `library`, or through events your page listens to. */
    const can = computed(() => {
        const library = adapter.value;
        const has = (name: keyof XMediaLibraryAdapter, event: string) => (library ? Boolean(library[name]) : listens(event));

        return {
            upload: has('upload', 'upload'),
            update: has('update', 'update'),
            remove: has('remove', 'remove'),
            replace: has('replace', 'replace'),
            restore: has('restore', 'restore'),
            createFolder: has('createFolder', 'createFolder'),
            move: has('move', 'move'),
            fromUrl: Boolean(library?.fromUrl),
            stock: Boolean(library?.stock),
        };
    });

    /** Everyone who uploaded a file that is loaded, for the "Uploaded by" filter. */
    const people = computed(() => [...new Set((adapter.value ? loaded.value : (props.files ?? [])).map((file) => personName(file.uploadedBy)).filter(Boolean))].sort());

    return { can, files, total, local, loading, failed, canLoadMore, uploads, people, filtered, fetch, loadMore, upload, retry, dismiss, update, remove, replace, restore, download, keep, createFolder, move, fromUrl, fromStock };
}

export type XMediaSource = ReturnType<typeof useMediaSource>;
