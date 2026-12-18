import { http } from '@inertiajs/vue3';

export type JsonResponse<T> = {
    status: number;
    ok: boolean;
    body: T;
    /** Laravel's validation messages, on a 422. */
    errors: Record<string, string>;
};

export type JsonOptions = {
    /** Cancels the request, such as when an upload is dismissed. */
    signal?: AbortSignal;
    /** How much of a file has been sent. */
    onUploadProgress?: (event: { loaded: number; total?: number }) => void;
};

/**
 * Sends a request that stays on the page and answers with JSON, such as Fortify's two-factor routes
 * or a setting that saves as it changes. It goes through Inertia's client, so the CSRF token comes along.
 * Pass FormData to send files.
 */
export async function json<T = unknown>(
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    url: string,
    data?: Record<string, unknown> | FormData,
    options: JsonOptions = {},
): Promise<JsonResponse<T>> {
    const response = await http.getClient().request({
        method,
        url,
        data,
        headers: { Accept: 'application/json' },
        signal: options.signal,
        onUploadProgress: options.onUploadProgress,
    });

    let body: unknown = null;

    try {
        body = response.data ? JSON.parse(response.data) : null;
    } catch {
        body = response.data;
    }

    const errors = Object.fromEntries(
        Object.entries(
            (body as { errors?: Record<string, string[]> } | null)?.errors ??
                {},
        ).map(([field, messages]) => [field, messages[0] ?? '']),
    );

    return {
        status: response.status,
        ok: response.status >= 200 && response.status < 300,
        body: body as T,
        errors,
    };
}
