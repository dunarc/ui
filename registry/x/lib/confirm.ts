import { computed, onBeforeUnmount, onMounted, shallowRef, watch, type ComputedRef, type ShallowRef, type WritableComputedRef } from 'vue';

type Host<Request, Answer> = {
    /** Kept after closing, so the text does not vanish during the closing animation. */
    shown: ShallowRef<Request | undefined>;
    open: WritableComputedRef<boolean>;
    loading: ComputedRef<boolean>;
    confirm: (answer: Answer) => Promise<void>;
};

type Confirm<Request, Answer> = {
    /** Resolves to true when confirmed, and to false when cancelled. */
    require: (request: Request) => Promise<boolean>;
    /** For the one component that shows the questions. */
    useHost: () => Host<Request, Answer>;
};

/** What useXConfirm and useXConfirmPopup share: one question at a time, answered with a promise. */
export function createConfirm<Request extends { onConfirm?: (answer: Answer) => unknown }, Answer = void>(): Confirm<Request, Answer> {
    type Pending = { request: Request; resolve: (confirmed: boolean) => void };

    const pending = shallowRef<Pending>();
    /** With a host in two layouts, only the first one asks. */
    const hosts = shallowRef<symbol[]>([]);

    function close(confirmed: boolean): void {
        pending.value?.resolve(confirmed);
        pending.value = undefined;
    }

    function useHost(): Host<Request, Answer> {
        const shown = shallowRef<Request>();
        const running = shallowRef<Pending>();
        const id = Symbol();

        onMounted(() => (hosts.value = [...hosts.value, id]));
        onBeforeUnmount(() => (hosts.value = hosts.value.filter((host) => host !== id)));

        watch(pending, (next) => (shown.value = next?.request ?? shown.value), { immediate: true, flush: 'sync' });

        return {
            shown,
            open: computed({ get: () => pending.value !== undefined && hosts.value[0] === id, set: (isOpen) => !isOpen && close(false) }),
            loading: computed(() => running.value !== undefined && running.value === pending.value),
            async confirm(answer) {
                const current = pending.value;

                running.value = current;

                try {
                    await current?.request.onConfirm?.(answer);

                    if (pending.value === current) {
                        close(true);
                    }
                } catch (error) {
                    // It stays open to try again. The project's error tracking still sees the error.
                    reportError(error);
                } finally {
                    running.value = undefined;
                }
            },
        };
    }

    return {
        require: (request) => {
            close(false);

            return new Promise((resolve) => {
                pending.value = { request, resolve };
            });
        },
        useHost,
    };
}
