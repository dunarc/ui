import { computed, shallowRef, toValue, watch, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue';

/** One way a chat went on from a message, with the versions further down it. */
interface Branch<T> {
    messages: T[];
    forks: Forks<T>;
}

/** The versions at each message, by its place in the chat. */
type Forks<T> = Record<number, { branches: Branch<T>[]; current: number }>;

const emptyBranch = <T>(): Branch<T> => ({ messages: [], forks: {} });

const pick = <T>(forks: Forks<T>, keep: (index: number) => boolean): Forks<T> =>
    Object.fromEntries(Object.entries(forks).filter(([index]) => keep(Number(index))));

export interface XChatVersionsState<T> {
    /** The messages to show. The chat's own, or an older version while a new answer is still being written. */
    shown: ComputedRef<T[]>;
    /** Keeps the chat from this message on as a version. Call it just before a new answer or question takes its place. */
    keep: (index: number) => void;
    /** Goes to another version of a message, counted from 1. What came after it comes back too. */
    show: (index: number, version: number) => void;
    /** Which version of a message is showing, and how many there are. Bind it to XChatMessage. */
    of: (index: number) => { version: number; versions: number };
    /** Forgets every version, such as when another chat is opened. */
    clear: () => void;
}

/**
 * Keeps earlier answers and questions, so trying again never loses one.
 * Takes the `messages` and `status` of the AI SDK's useChat, or a list of your own.
 */
export function useChatVersions<T>(messages: Ref<T[]>, status: MaybeRefOrGetter<string> = 'ready'): XChatVersionsState<T> {
    const forks = shallowRef<Forks<T>>({});
    /** What people look at while the chat writes to another version. */
    const view = shallowRef<T[]>();
    let writing: { branch: Branch<T>; index: number } | undefined;

    const shown = computed(() => view.value ?? messages.value);
    const busy = computed(() => ['submitted', 'streaming'].includes(toValue(status)));

    function clear(): void {
        forks.value = {};
        view.value = undefined;
        writing = undefined;
    }

    function keep(index: number): void {
        const tail = shown.value.slice(index);

        // Nothing to keep, such as when the last try gave no answer at all.
        if (busy.value || !tail.length) {
            return;
        }

        const { branches, current } = forks.value[index] ?? { branches: [emptyBranch<T>()], current: 0 };
        const kept = branches.map((branch, place) => (place === current ? { messages: tail, forks: pick(forks.value, (place) => place > index) } : branch));

        forks.value = { ...pick(forks.value, (place) => place < index), [index]: { branches: [...kept, emptyBranch<T>()], current: kept.length } };
    }

    function show(index: number, version: number): void {
        const fork = forks.value[index];
        const target = fork?.branches[version - 1];

        if (!fork || !target || version - 1 === fork.current) {
            return;
        }

        const left: Branch<T> = { messages: shown.value.slice(index), forks: pick(forks.value, (place) => place > index) };

        if (busy.value && !writing) {
            writing = { branch: left, index };
            view.value = messages.value;
        }

        // A try that gave no answer is not kept.
        const isEmpty = !left.messages.length && writing?.branch !== left;
        const branches = fork.branches.flatMap((branch, place) => (place !== fork.current ? [branch] : isEmpty ? [] : [left]));
        const next = [...shown.value.slice(0, index), ...target.messages];

        forks.value = { ...pick(forks.value, (place) => place < index), [index]: { branches, current: branches.indexOf(target) }, ...target.forks };

        if (target === writing?.branch) {
            view.value = undefined;
            writing = undefined;
        } else if (writing) {
            view.value = next;
        } else {
            messages.value = next;
        }
    }

    // The answer is done, so the chat goes on from the version people are looking at.
    watch(busy, (isBusy) => {
        if (isBusy || !writing || !view.value) {
            return;
        }

        writing.branch.messages = messages.value.slice(writing.index);
        messages.value = view.value;
        view.value = undefined;
        writing = undefined;
    });

    function of(index: number): { version: number; versions: number } {
        const fork = forks.value[index];

        return { version: (fork?.current ?? 0) + 1, versions: fork?.branches.length ?? 1 };
    }

    return { shown, keep, show, of, clear };
}
