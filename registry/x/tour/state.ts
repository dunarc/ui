import { computed, shallowReactive, shallowRef, type ComputedRef } from 'vue';

/** What the XTour that shows a tour lets the rest of the app do. */
export type XTourController = { next: () => void; back: () => void; go: (index: number) => void; stop: () => void; once: () => boolean };

type Running = { id: string; index: number };

const sessionKey = 'x-tour';
const seenKey = (id: string) => `x-tour:${id}`;
const hintKey = (id: string) => `x-tour-hint:${id}`;

/** Private browsing and some embeds refuse storage. The tour still runs, it just forgets. */
function store(kind: 'local' | 'session'): Storage | undefined {
    try {
        return kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
    } catch {
        return undefined;
    }
}

function resumed(): Running | null {
    try {
        const value = JSON.parse(store('session')?.getItem(sessionKey) ?? 'null') as Running | null;

        return value && typeof value.id === 'string' && Number.isInteger(value.index) ? value : null;
    } catch {
        return null;
    }
}

/** The tour on screen. A full page load picks it up again from sessionStorage, so a plain link between pages keeps the tour going. */
const running = shallowRef<Running | null>(resumed());
/** Every XTour on screen, by tour id. With the same tour in two layouts, only the first one shows it. */
const hosts = shallowReactive(new Map<string, { key: symbol; controller: XTourController }[]>());
const hiddenHints = shallowReactive(new Set<string>());
const doneHints = shallowReactive(new Set<string>());

function write(value: Running | null): void {
    running.value = value;

    try {
        if (value) {
            store('session')?.setItem(sessionKey, JSON.stringify(value));
        } else {
            store('session')?.removeItem(sessionKey);
        }
    } catch {
        // Storage full or refused: the tour carries on without resuming.
    }
}

const controllerOf = (id: string | undefined) => (id ? hosts.get(id)?.[0]?.controller : undefined);

/** For XTour: takes part in showing the tour with this id. Returns a function that stops it. */
export function registerTour(id: string, key: symbol, controller: XTourController): () => void {
    hosts.set(id, [...(hosts.get(id) ?? []), { key, controller }]);

    return () => {
        const rest = (hosts.get(id) ?? []).filter((host) => host.key !== key);

        if (rest.length) {
            hosts.set(id, rest);
        } else {
            hosts.delete(id);
        }
    };
}

/** For XTour: whether this one shows its tour now. */
export function isShowing(id: string, key: symbol): boolean {
    return running.value?.id === id && hosts.get(id)?.[0]?.key === key;
}

/** For XTour: moves the tour on screen to another step. */
export function setStep(index: number): void {
    if (running.value) {
        write({ id: running.value.id, index });
    }
}

/** For XTour: the tour has ended. */
export function endTour(id: string, remember: boolean): void {
    if (running.value?.id === id) {
        write(null);
    }

    if (remember) {
        try {
            store('local')?.setItem(seenKey(id), '1');
        } catch {
            // Without storage, "once" falls back to once per visit.
        }
    }
}

/** Whether the tour was finished or skipped before, on this browser. */
export function seen(id: string): boolean {
    return store('local')?.getItem(seenKey(id)) === '1';
}

/** Starts a tour, at its first step or at `from`. A tour with `once` that was seen before does not start. Returns whether it started. */
export function start(id: string, from = 0): boolean {
    if (controllerOf(id)?.once() && seen(id)) {
        return false;
    }

    write({ id, index: from });

    return true;
}

/** For XTourHint: whether a hint is hidden, by its group or because it was dismissed for good. */
export function isHintHidden(id: string | undefined, group: string | undefined): boolean {
    return (group !== undefined && hiddenHints.has(group)) || (id !== undefined && (doneHints.has(id) || store('local')?.getItem(hintKey(id)) === '1'));
}

/** For XTourHint: "Got it" on a hint with `once`. */
export function dismissHint(id: string, remember: boolean): void {
    doneHints.add(id);

    if (remember) {
        try {
            store('local')?.setItem(hintKey(id), '1');
        } catch {
            // It stays hidden until the page reloads.
        }
    }
}

export type XTourApi = {
    start: typeof start;
    next: () => void;
    back: () => void;
    go: (index: number) => void;
    stop: () => void;
    /** Forgets that a tour with `once` was seen, so it can run again. */
    reset: (id: string) => void;
    seen: typeof seen;
    /** Shows or hides every XTourHint in a group at once. */
    hints: (group: string, visible?: boolean) => void;
    /** The id of the tour on screen, or null. */
    active: ComputedRef<string | null>;
    /** The step it is on, counted from 0. */
    index: ComputedRef<number>;
};

/** Starts and steers tours from anywhere: the XTour with that id shows them. */
export function useXTour(): XTourApi {
    const active = computed(() => running.value?.id ?? null);

    return {
        start,
        next: () => controllerOf(running.value?.id)?.next(),
        back: () => controllerOf(running.value?.id)?.back(),
        go: (index) => (controllerOf(running.value?.id) ? controllerOf(running.value?.id)!.go(index) : running.value && write({ id: running.value.id, index })),
        stop: () => (controllerOf(running.value?.id) ? controllerOf(running.value?.id)!.stop() : write(null)),
        reset(id) {
            store('local')?.removeItem(seenKey(id));
        },
        seen,
        hints(group, visible = true) {
            if (visible) {
                hiddenHints.delete(group);
            } else {
                hiddenHints.add(group);
            }
        },
        active,
        index: computed(() => running.value?.index ?? 0),
    };
}
