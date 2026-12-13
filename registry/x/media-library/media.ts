import { formatFileSize, matchesAccept } from '@/components/x/file-picker';
import type { XMediaColumns, XMediaFile, XMediaKind, XMediaLibraryAdapter, XMediaPerson, XMediaProgress, XMediaQuery } from './types';

const EXTENSIONS: Record<string, XMediaKind> = {
    jpg: 'image', jpeg: 'image', png: 'image', gif: 'image', webp: 'image', avif: 'image', svg: 'image', bmp: 'image', heic: 'image',
    mp4: 'video', webm: 'video', mov: 'video', m4v: 'video', ogv: 'video', avi: 'video', mkv: 'video',
    mp3: 'audio', wav: 'audio', ogg: 'audio', m4a: 'audio', aac: 'audio', flac: 'audio', oga: 'audio',
    pdf: 'pdf',
    doc: 'word', docx: 'word', odt: 'word', rtf: 'word',
    xls: 'excel', xlsx: 'excel', ods: 'excel', csv: 'excel',
};

export const xMediaKinds: XMediaKind[] = ['image', 'video', 'audio', 'pdf', 'word', 'excel', 'file'];

export function extensionOf(name: string): string {
    return /\.(\w{1,5})$/.exec(name)?.[1]?.toLowerCase() ?? '';
}

/** Image, video, audio, PDF, Word, Excel or another file, from `kind`, the mime type or the name. */
export function mediaKind(file: { kind?: XMediaKind; mime?: string; type?: string; name: string }): XMediaKind {
    if (file.kind) {
        return file.kind;
    }

    const mime = (file.mime ?? file.type ?? '').toLowerCase();
    const group = mime.split('/')[0];

    if (group === 'image' || group === 'video' || group === 'audio') {
        return group;
    }

    return mime === 'application/pdf' ? 'pdf' : (EXTENSIONS[extensionOf(file.name)] ?? 'file');
}

export const isGif = (file: { mime?: string; name: string }) => file.mime === 'image/gif' || extensionOf(file.name) === 'gif';

/** Crop, rotate and flip work on still pictures the browser can draw. */
export const canEdit = (file: XMediaFile) => mediaKind(file) === 'image' && !isGif(file) && !['svg', 'heic'].includes(extensionOf(file.name)) && file.mime !== 'image/svg+xml';

/** 1:05, or 1:02:05 for an hour or more. */
export function formatDuration(seconds: number): string {
    const whole = Math.max(0, Math.round(seconds));
    const [hours, minutes, rest] = [Math.floor(whole / 3600), Math.floor((whole % 3600) / 60), whole % 60];
    const pad = (value: number) => String(value).padStart(2, '0');

    return hours ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${minutes}:${pad(rest)}`;
}

/** Such as "12 Dec, 2026". */
export function formatMediaDate(value: string | undefined, locale?: string): string {
    if (!value) {
        return '';
    }

    const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    const parts = new Intl.DateTimeFormat(locale ?? 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).formatToParts(date);
    const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';

    return locale ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date) : `${part('day')} ${part('month')}, ${part('year')}`;
}

export function personName(person: XMediaPerson | string | null | undefined): string {
    return typeof person === 'string' ? person : (person?.name ?? '');
}

/** Width × height, the length, or the pages. */
export function mediaDimensions(file: XMediaFile): string {
    if (file.width && file.height) {
        return `${file.width}×${file.height}`;
    }

    if (file.duration !== undefined) {
        return formatDuration(file.duration);
    }

    return file.pages ? `${file.pages} ${file.pages === 1 ? 'page' : 'pages'}` : '';
}

/** "living-room.jpg" for a file name with no extension shown in the type. */
export function typeLabel(file: XMediaFile, names: Record<XMediaKind, string>): string {
    const kind = mediaKind(file);

    if (kind === 'image' && isGif(file)) {
        return 'GIF';
    }

    return kind === 'file' ? extensionOf(file.name).toUpperCase() || names.file : names[kind];
}

/** Such as "Image · 1.8 MB · 4000×2667". */
export function describeMedia(file: XMediaFile, names: Record<XMediaKind, string>): string {
    return [typeLabel(file, names), file.size !== undefined && formatFileSize(file.size), mediaDimensions(file)].filter(Boolean).join(' · ');
}

export function defaultQuery(perPage = 24): XMediaQuery {
    return { search: '', kinds: [], from: null, to: null, uploadedBy: null, folder: null, sort: 'newest', page: 1, perPage, extra: {} };
}

/** How many filters in the drawer are on, for the count on the Filters button. */
export function filterCount(query: XMediaQuery): number {
    const extra = Object.values(query.extra).filter((value) => value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && !value.length));

    return (query.kinds.length ? 1 : 0) + (query.from || query.to ? 1 : 0) + (query.uploadedBy ? 1 : 0) + extra.length;
}

/** Whether a saved file fits an accept rule such as image/* or .pdf,.docx. */
export function acceptsMedia(file: { name: string; mime?: string }, accept: string | undefined): boolean {
    const rules = (accept ?? '').toLowerCase().split(',').map((rule) => rule.trim()).filter(Boolean);
    const name = file.name.toLowerCase();
    const type = (file.mime ?? '').toLowerCase();
    const kind = mediaKind(file);

    return (
        rules.length === 0 ||
        rules.some((rule) => (rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? (type ? type.startsWith(rule.slice(0, -1)) : kind === rule.slice(0, -2)) : type === rule))
    );
}

/** Search, filters and sort for a library that is all in the browser. Your own filters are left to you. */
export function filterMedia(files: XMediaFile[], query: XMediaQuery): XMediaFile[] {
    const words = query.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const day = (file: XMediaFile) => file.createdAt?.slice(0, 10) ?? '';

    const found = files.filter((file) => {
        const text = [file.name, file.title, file.alt, file.caption].filter(Boolean).join(' ').toLowerCase();

        return (
            words.every((word) => text.includes(word)) &&
            (!query.kinds.length || query.kinds.includes(mediaKind(file))) &&
            (!query.from || day(file) >= query.from) &&
            (!query.to || day(file) <= query.to) &&
            (!query.uploadedBy || personName(file.uploadedBy) === query.uploadedBy) &&
            (query.folder === null || file.folder === query.folder) &&
            acceptsMedia(file, query.accept)
        );
    });

    const time = (file: XMediaFile) => (file.createdAt ? new Date(file.createdAt).getTime() : 0);
    const order: Record<XMediaQuery['sort'], (a: XMediaFile, b: XMediaFile) => number> = {
        newest: (a, b) => time(b) - time(a),
        oldest: (a, b) => time(a) - time(b),
        name: (a, b) => a.name.localeCompare(b.name),
        largest: (a, b) => (b.size ?? 0) - (a.size ?? 0),
    };

    return found.sort(order[query.sort]);
}

/** Why a file can't be uploaded, or nothing when it can. */
export function checkFile(file: File, rules: { accept?: string; maxSize?: number }, words: { type: (name: string) => string; size: (size: string, limit: string) => string }): string | undefined {
    if (!matchesAccept(file, rules.accept)) {
        return words.type(extensionOf(file.name).toUpperCase() || file.type || file.name);
    }

    if (rules.maxSize && file.size > rules.maxSize * 1024 * 1024) {
        return words.size(formatFileSize(file.size), `${rules.maxSize} MB`);
    }

    return undefined;
}

/** The grid's classes for a set number of columns. Each screen size reads its own variable, which `columnStyle` fills in. */
export const columnClass =
    'grid-cols-[repeat(var(--x-media-cols-base),minmax(0,1fr))] sm:grid-cols-[repeat(var(--x-media-cols-sm),minmax(0,1fr))] md:grid-cols-[repeat(var(--x-media-cols-md),minmax(0,1fr))] lg:grid-cols-[repeat(var(--x-media-cols-lg),minmax(0,1fr))] xl:grid-cols-[repeat(var(--x-media-cols-xl),minmax(0,1fr))]';

const columnSizes = ['base', 'sm', 'md', 'lg', 'xl'] as const;

/** The column count at each screen size, as CSS variables. A size left out takes the one below it, and phones start at two. */
export function columnStyle(columns: XMediaColumns): Record<string, string> {
    const sizes = typeof columns === 'number' ? { base: columns } : columns;
    let count = 2;

    return Object.fromEntries(
        columnSizes.map((size) => {
            count = Math.min(12, Math.max(1, Math.round(sizes[size] ?? count)));

            return [`--x-media-cols-${size}`, String(count)];
        }),
    );
}

/** A percentage from a number or from the progress event of axios or XMLHttpRequest. */
export function toPercent(value: XMediaProgress): number {
    const percent = typeof value === 'number' ? value : value.total ? (value.loaded / value.total) * 100 : 0;

    return Math.min(100, Math.max(0, Math.round(percent)));
}

/** Takes the value out of an axios response and a Laravel resource, so `axios.get(...)` can be returned as it is. */
export async function unwrap<T>(value: unknown): Promise<T> {
    let result = await value;

    if (result && typeof result === 'object' && 'data' in result && 'status' in result && 'headers' in result) {
        result = (result as { data: unknown }).data;
    }

    // A single Laravel resource comes as { data: {...} }.
    if (result && typeof result === 'object' && !Array.isArray(result) && Object.keys(result).length === 1 && 'data' in result && !Array.isArray((result as { data: unknown }).data)) {
        result = (result as { data: unknown }).data;
    }

    return result as T;
}

/** A page of files from a plain list, Laravel's paginate(), a resource collection, or { files, total }. */
export async function unwrapPage(value: unknown): Promise<{ files: XMediaFile[]; total: number }> {
    const page = await unwrap<unknown>(value);

    if (Array.isArray(page)) {
        return { files: page, total: page.length };
    }

    const body = (page ?? {}) as { data?: XMediaFile[]; files?: XMediaFile[]; total?: number; meta?: { total?: number } };
    const files = body.files ?? body.data ?? [];

    return { files, total: body.total ?? body.meta?.total ?? files.length };
}

/** Connects the library, the chooser and the Media picker to your server. Each function may return its value, a promise, or an axios response. */
export function defineMediaLibrary<T extends XMediaLibraryAdapter>(adapter: T): T {
    return adapter;
}

/** Width and height of a picture, or the length of a video or audio file, read in the browser. */
export function readMediaInfo(file: File): Promise<{ width?: number; height?: number; duration?: number }> {
    const kind = mediaKind(file);
    const url = URL.createObjectURL(file);
    const done = <T>(value: T) => {
        URL.revokeObjectURL(url);

        return value;
    };

    return new Promise((resolve) => {
        if (kind === 'image') {
            const image = new Image();

            image.onload = () => resolve(done({ width: image.naturalWidth, height: image.naturalHeight }));
            image.onerror = () => resolve(done({}));
            image.src = url;
        } else if (kind === 'video' || kind === 'audio') {
            const element = document.createElement(kind);

            element.preload = 'metadata';
            element.onloadedmetadata = () =>
                resolve(done(element instanceof HTMLVideoElement ? { width: element.videoWidth, height: element.videoHeight, duration: element.duration } : { duration: element.duration }));
            element.onerror = () => resolve(done({}));
            element.src = url;
        } else {
            resolve(done({}));
        }
    });
}
