import { defineMediaLibrary } from '@/components/x/media-library';
import type {
    XMediaFile,
    XMediaId,
    XMediaPage,
    XMediaQuery,
} from '@/components/x/media-library';
import { json } from '@/lib/json';
import type { Id } from '@/types';
import type { JsonResponse } from '@/lib/json';
import {
    destroy,
    index,
    replace,
    restore,
    store,
    update,
} from '@/routes/projects/files';

/** The library reads a failed upload's reason from here, as it would from axios. */
function check<T>(response: JsonResponse<T>): T {
    if (!response.ok) {
        const reason =
            Object.values(response.errors)[0] ||
            (response.body as { message?: string } | null)?.message ||
            'Something went wrong. Try again.';

        throw Object.assign(new Error(reason), {
            response: { data: { message: reason } },
        });
    }

    return response.body;
}

/** The search, filters and sort, as FileController::index() reads them. */
function search(query: XMediaQuery): string {
    const params = new URLSearchParams({
        sort: query.sort,
        page: String(query.page),
        perPage: String(query.perPage),
    });

    if (query.search) {
        params.set('search', query.search);
    }

    query.kinds.forEach((kind) => params.append('kinds[]', kind));

    if (query.from) {
        params.set('from', query.from);
    }

    if (query.to) {
        params.set('to', query.to);
    }

    if (query.uploadedBy) {
        params.set('uploadedBy', query.uploadedBy);
    }

    return params.toString();
}

function form(file: File, fields: Record<string, string> = {}): FormData {
    const data = new FormData();

    data.append('file', file);
    Object.entries(fields).forEach(([key, value]) => data.append(key, value));

    return data;
}

/**
 * The media library on a project's Files tab, talking to FileController. `changed` runs after files are added
 * or deleted, so the page can bring its counts and activity up to date.
 */
export function projectFiles(project: string, changed: () => void = () => {}) {
    // The library hands back the ids the server sent, which are this app's Id: numbers, or UUIDs with --ids uuid.
    const one = (id: XMediaId) => ({
        project,
        file: id as Id,
    });

    return defineMediaLibrary({
        list: async (query: XMediaQuery): Promise<XMediaPage> =>
            check(
                await json<{ files: XMediaFile[]; total: number }>(
                    'get',
                    `${index({ project: project }).url}?${search(query)}`,
                ),
            ),
        upload: async (file, { progress, signal }) => {
            const saved = check(
                await json<XMediaFile>(
                    'post',
                    store({ project: project }).url,
                    form(file),
                    {
                        signal,
                        onUploadProgress: progress,
                    },
                ),
            );

            changed();

            return saved;
        },
        update: async (id, fields) =>
            check(await json<XMediaFile>('patch', update(one(id)).url, fields)),
        remove: async (ids) => {
            const result = check(
                await json('delete', destroy({ project: project }).url, {
                    ids,
                }),
            );

            changed();

            return result;
        },
        replace: async (id, file, { edited, progress }) =>
            check(
                await json<XMediaFile>(
                    'post',
                    replace(one(id)).url,
                    form(file, { edited: edited ? '1' : '0' }),
                    { onUploadProgress: progress },
                ),
            ),
        restore: async (id) =>
            check(await json<XMediaFile>('post', restore(one(id)).url)),
    });
}
