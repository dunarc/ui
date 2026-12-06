import { ref } from 'vue';

export type XToastType = 'success' | 'error' | 'info' | 'warning' | 'wait';

export type XToastOptions = {
    description?: string;
    /** Milliseconds. 0 keeps it until it is dismissed. */
    duration?: number;
    /** One button, such as Undo. */
    action?: { label: string; onClick: () => void };
};

export type XToast = XToastOptions & { id: number; type: XToastType; title: string; duration: number; /** 0 to 100. */ progress?: number };

const MAX = 3;
const DURATION = 4000;
let lastId = 0;

export const toasts = ref<XToast[]>([]);

function push(type: XToastType, title: string, options: XToastOptions = {}, progress?: number): number {
    const id = ++lastId;

    // Something to click or read twice gets longer.
    const duration = type === 'wait' ? 0 : options.action || type === 'error' ? DURATION * 2 : DURATION;

    toasts.value = [...toasts.value, { duration, ...options, id, type, title, progress }].slice(-MAX);

    return id;
}

function update(id: number, changes: Partial<Omit<XToast, 'id'>>): void {
    toasts.value = toasts.value.map((toast) => (toast.id === id ? { ...toast, ...changes } : toast));
}

function dismiss(id: number): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
}

/** Ends a wait or progress toast. It becomes a normal one, or a new one if it was already closed. */
function finish(type: XToastType, id: number, title: string, options: XToastOptions = {}): void {
    if (toasts.value.some((toast) => toast.id === id)) {
        update(id, { description: undefined, duration: type === 'error' ? DURATION * 2 : DURATION, ...options, type, title, progress: undefined });
    } else {
        push(type, title, options);
    }
}

const api = {
    success: (title: string, options?: XToastOptions) => push('success', title, options),
    error: (title: string, options?: XToastOptions) => push('error', title, options),
    info: (title: string, options?: XToastOptions) => push('info', title, options),
    warning: (title: string, options?: XToastOptions) => push('warning', title, options),
    /** Stays, with a spinner, until `complete`, `fail` or `dismiss`. */
    wait: (title: string, options?: XToastOptions) => push('wait', title, options),
    /** Like `wait`, with a percentage. */
    progress: (title: string, options?: XToastOptions) => push('wait', title, options, 0),
    setProgress: (id: number, percent: number) => update(id, { progress: Math.min(100, Math.max(0, percent)) }),
    complete: (id: number, title: string, options?: XToastOptions) => finish('success', id, title, options),
    fail: (id: number, title: string, options?: XToastOptions) => finish('error', id, title, options),
    update,
    dismiss,
    clear: () => {
        toasts.value = [];
    },
    /** Shows a message sent by the backend. Ignores anything else. */
    flash: (payload: unknown) => {
        const { type, message, title } = (payload ?? {}) as { type?: string; message?: string; title?: string };

        if (message || title) {
            push(type === 'success' || type === 'error' || type === 'warning' ? type : 'info', title ?? message!, { description: title ? message : undefined });
        }
    },
};

export function useXToast(): typeof api {
    return api;
}
