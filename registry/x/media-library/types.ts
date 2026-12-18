import type { XTreeItem } from '@/components/x/tree-view';

/** Word and Excel are kept apart from other files, so they can be filtered. */
export type XMediaKind = 'image' | 'video' | 'audio' | 'pdf' | 'word' | 'excel' | 'file';

export type XMediaId = string | number;

/** A page or record that uses the file. */
export type XMediaUsage = { label: string; url?: string };

export type XMediaPerson = { name: string; avatar?: string | null };

export type XMediaFile = {
    id: XMediaId;
    /** The file name, such as living-room.jpg. */
    name: string;
    /** Address of the file itself. */
    url: string;
    /** A smaller copy for tiles. The file itself is used when missing. */
    thumbUrl?: string | null;
    /** Such as image/jpeg. */
    mime?: string;
    /** Worked out from the mime type or the name when missing. */
    kind?: XMediaKind;
    /** In bytes. */
    size?: number;
    width?: number;
    height?: number;
    /** Length of a video or audio file, in seconds. */
    duration?: number;
    /** Pages of a PDF. */
    pages?: number;
    alt?: string | null;
    title?: string | null;
    caption?: string | null;
    description?: string | null;
    /** Such as 2026-12-12 or a full ISO date and time. */
    createdAt?: string;
    uploadedBy?: XMediaPerson | string | null;
    folder?: XMediaId | null;
    /** Shown under "Used on". A file in use asks harder before it is deleted. */
    usages?: XMediaUsage[];
    /** Set once the picture has been edited. Turns on "Restore original". */
    edited?: boolean;
    /** A short label on the tile and beside the name in the list, such as "In a comment". */
    badge?: string;
};

/** The words a person can change in the details dialog. */
export type XMediaFields = { alt?: string | null; title?: string | null; caption?: string | null; description?: string | null };

export type XMediaSort = 'newest' | 'oldest' | 'name' | 'largest';

/**
 * How many columns the grid has: one number for every screen, or a number from each screen size up, as in Tailwind:
 * sm from 640px, md from 768px, lg from 1024px and xl from 1280px. A size left out takes the one below it.
 */
export type XMediaColumns = number | { base?: number; sm?: number; md?: number; lg?: number; xl?: number };

/** What the page asks the server for. Sent to `list`, or given back by `v-model:query`. */
export type XMediaQuery = {
    search: string;
    kinds: XMediaKind[];
    /** Uploaded on or after this day, such as 2026-12-01. */
    from: string | null;
    /** Uploaded on or before this day. */
    to: string | null;
    /** The name of the person, as in `uploadedBy`. */
    uploadedBy: string | null;
    folder: XMediaId | null;
    sort: XMediaSort;
    /** Starts at 1. */
    page: number;
    perPage: number;
    /** Your own filters, from the filters slot. */
    extra: Record<string, unknown>;
    /** Set by the chooser from its `accept`, such as image/*. List only files that match. */
    accept?: string;
};

export type XMediaFolder = Omit<XTreeItem, 'children'> & { /** Files inside, shown beside the name. */ count?: number; children?: XMediaFolder[] };

export type XMediaUploadStatus = 'queued' | 'uploading' | 'processing' | 'done' | 'failed';

export type XMediaUpload = {
    key: string;
    file: File;
    name: string;
    kind: XMediaKind;
    /** A local address for pictures, shown while the file uploads. */
    preview: string | null;
    /** 0 to 100. */
    progress: number;
    status: XMediaUploadStatus;
    /** Why it failed, such as "Too large: 180 MB. The limit is 100 MB." */
    error?: string;
    /** Turned away before sending, such as for being too large, so trying again can't help. */
    refused?: boolean;
    /** The file as the server saved it. */
    result?: XMediaFile;
    folder?: XMediaId | null;
};

/** What `upload` can report: a number from 0 to 100, or the progress event of axios or XMLHttpRequest. */
export type XMediaProgress = number | { loaded: number; total?: number };

export type XMediaUploadOptions = { progress: (value: XMediaProgress) => void; signal: AbortSignal; folder: XMediaId | null };

/** A page of files. Laravel's paginate(), a resource collection or a plain list all work. */
export type XMediaPage = XMediaFile[] | { data: XMediaFile[]; total?: number; meta?: { total?: number } } | { files: XMediaFile[]; total?: number };

/** A stock photo found by search, such as one from Unsplash. */
/** A photo from a stock service such as Unsplash or Pexels, in the shape your server returns it. */
export type XMediaStockPhoto = {
    id: XMediaId;
    url: string;
    thumbUrl?: string;
    name?: string;
    alt?: string;
    width?: number;
    height?: number;
    /** The photographer, linked to their profile: "Photo by {author} on {site}". */
    author?: { name: string; url?: string };
    /** The service, linked to its home page. */
    site?: { name: string; url?: string };
    /** Plain text credit, shown when there is no author. */
    credit?: string;
};

/** One page of stock results. `total` turns on "Load more". */
export type XMediaStockPage = { results: XMediaStockPhoto[]; total?: number };

/** Each function may return its value, a promise of it, or an axios response with it inside. */
export type XMediaLibraryAdapter = {
    list: (query: XMediaQuery) => unknown;
    upload?: (file: File, options: XMediaUploadOptions) => unknown;
    update?: (id: XMediaId, fields: XMediaFields) => unknown;
    remove?: (ids: XMediaId[]) => unknown;
    /** Swaps the file but keeps the record. An edited picture comes here too, with `edited` true, and the server keeps the original. */
    replace?: (id: XMediaId, file: File, options: { edited: boolean; progress: (value: XMediaProgress) => void }) => unknown;
    /** Puts back the file as it was first uploaded. */
    restore?: (id: XMediaId) => unknown;
    /** Several files at once, such as a zip. Without it, each file downloads on its own. */
    download?: (ids: XMediaId[]) => unknown;
    createFolder?: (name: string, parent: XMediaId | null) => unknown;
    move?: (ids: XMediaId[], folder: XMediaId | null) => unknown;
    /** "From a URL" in the chooser: the server downloads the file and adds it to the library. */
    fromUrl?: (url: string) => unknown;
    /** "Stock photos" in the chooser. */
    /** Search returns a list or an `XMediaStockPage`. Save keeps the picked photo in the library and returns its file. */
    stock?: { search: (text: string, page: number) => unknown; save: (photo: XMediaStockPhoto) => unknown };
};

/** What the details dialog may do. Each one left out hides its button. */
export type XMediaDetailsActions = {
    update?: (id: XMediaId, fields: XMediaFields) => Promise<void>;
    remove?: (ids: XMediaId[]) => Promise<void>;
    replace?: (id: XMediaId, file: File, edited: boolean) => Promise<void>;
    restore?: (id: XMediaId) => Promise<void>;
    download?: (files: XMediaFile[]) => void;
};

export type XMediaLabels = typeof import('./labels').xMediaLabels;
