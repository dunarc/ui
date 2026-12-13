import { computed, onScopeDispose, reactive, ref, type ComputedRef, type Ref } from 'vue';
import { filePickerKey } from '@/components/x/file-picker';
import { xMediaLabels } from './labels';
import { checkFile, mediaKind, toPercent, unwrap } from './media';
import type { XMediaFile, XMediaId, XMediaUpload, XMediaUploadOptions } from './types';

export type XMediaUploadsOptions = {
    /** Sends one file. Return the saved file, a promise of it, or an axios response. */
    upload: (file: File, options: XMediaUploadOptions) => unknown;
    /** Such as image/* or .pdf,.docx. Checked before anything is sent. */
    accept?: string;
    /** Largest file, in megabytes. */
    maxSize?: number;
    /** Files sent at the same time. */
    concurrency?: number;
    /** Runs for each file the server saved. */
    onDone?: (file: XMediaFile, upload: XMediaUpload) => void;
    /** The reasons shown when a file is turned away. */
    labels?: Pick<typeof xMediaLabels, 'tooLarge' | 'wrongType' | 'failed'>;
};

export type XMediaUploads = {
    /** Every upload in this queue, newest first, until it is dismissed. */
    items: Ref<XMediaUpload[]>;
    /** Uploads still waiting or sending. */
    active: ComputedRef<number>;
    /** Checks the files, then queues the ones that pass. Returns every upload, failed ones included. */
    add: (files: File[] | FileList, folder?: XMediaId | null) => XMediaUpload[];
    retry: (key: string) => void;
    /** Stops an upload that is still sending, and takes it off the list. */
    dismiss: (key: string) => void;
    /** Takes finished and failed uploads off the list. */
    clear: () => void;
};

/** An upload queue: checks type and size first, sends a few files at a time, and tracks the progress of each. */
export function useMediaUploads(options: XMediaUploadsOptions): XMediaUploads {
    const labels = options.labels ?? xMediaLabels;
    const items = ref<XMediaUpload[]>([]);
    const controllers = new Map<string, AbortController>();
    const active = computed(() => items.value.filter((item) => item.status === 'queued' || item.status === 'uploading' || item.status === 'processing').length);

    function pump(): void {
        const limit = options.concurrency ?? 2;
        const sending = items.value.filter((item) => item.status === 'uploading' || item.status === 'processing').length;
        const waiting = items.value.filter((item) => item.status === 'queued').reverse();

        waiting.slice(0, Math.max(0, limit - sending)).forEach((item) => void send(item));
    }

    async function send(item: XMediaUpload): Promise<void> {
        const controller = new AbortController();

        controllers.set(item.key, controller);
        item.status = 'uploading';
        item.progress = 0;
        item.error = undefined;

        try {
            const progress: XMediaUploadOptions['progress'] = (value) => {
                item.progress = toPercent(value);
                // Sent, but the server is still working on it, such as making thumbnails.
                item.status = item.progress >= 100 ? 'processing' : 'uploading';
            };
            const saved = await unwrap<XMediaFile>(options.upload(item.file, { progress, signal: controller.signal, folder: item.folder ?? null }));

            if (controller.signal.aborted) {
                return;
            }

            item.progress = 100;
            item.status = 'done';
            item.result = saved;
            options.onDone?.(saved, item);
        } catch (error) {
            if (!controller.signal.aborted) {
                item.status = 'failed';
                item.error = (error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? labels.failed;
            }
        } finally {
            controllers.delete(item.key);
            pump();
        }
    }

    function add(files: File[] | FileList, folder: XMediaId | null = null): XMediaUpload[] {
        const added = Array.from(files).map((file) => {
            const error = checkFile(file, options, { type: labels.wrongType, size: labels.tooLarge });
            const kind = mediaKind(file);

            return reactive<XMediaUpload>({
                key: `${filePickerKey(file)}:${Math.random().toString(36).slice(2, 8)}`,
                file,
                name: file.name,
                kind,
                preview: kind === 'image' && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : null,
                progress: 0,
                status: error ? 'failed' : 'queued',
                error,
                refused: Boolean(error),
                folder,
            }) as XMediaUpload;
        });

        items.value = [...added.reverse(), ...items.value];
        pump();

        return added;
    }

    function retry(key: string): void {
        const item = items.value.find((upload) => upload.key === key);

        // A file that broke a rule fails again, so only send errors are retried.
        if (item?.status === 'failed' && !checkFile(item.file, options, { type: labels.wrongType, size: labels.tooLarge })) {
            item.status = 'queued';
            item.error = undefined;
            pump();
        }
    }

    function forget(item: XMediaUpload): void {
        controllers.get(item.key)?.abort();
        controllers.delete(item.key);

        if (item.preview) {
            URL.revokeObjectURL(item.preview);
        }
    }

    function dismiss(key: string): void {
        const item = items.value.find((upload) => upload.key === key);

        if (item) {
            forget(item);
            items.value = items.value.filter((upload) => upload !== item);
            pump();
        }
    }

    function clear(): void {
        const finished = items.value.filter((item) => item.status === 'done' || item.status === 'failed');

        finished.forEach(forget);
        items.value = items.value.filter((item) => !finished.includes(item));
    }

    onScopeDispose(() => items.value.forEach(forget));

    return { items, active, add, retry, dismiss, clear };
}
