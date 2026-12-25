import { ref, watch, type Ref } from 'vue';
import type { Bill } from '@/types';

/**
 * Asks the server what a checkout or a change costs, a moment after the choices stop changing. The
 * provider works out tax, discounts and the credit for unused time, so the page never guesses them.
 * `address` gives the address to ask, or null while there is nothing to ask yet.
 */
export function useBillPreview(address: () => string | null): {
    bill: Ref<Bill | null>;
    loading: Ref<boolean>;
    problem: Ref<string | null>;
    refresh: () => void;
} {
    const bill = ref<Bill | null>(null);
    const loading = ref(false);
    const problem = ref<string | null>(null);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let asked = 0;

    function schedule(url: string | null): void {
        clearTimeout(timer);

        if (url === null) {
            loading.value = false;

            return;
        }

        loading.value = true;
        timer = setTimeout(() => void ask(url), 300);
    }

    watch(address, schedule, { immediate: true });

    async function ask(url: string): Promise<void> {
        const ask = ++asked;
        const response = await fetch(url, {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
        }).catch(() => null);

        // Only the answer for what is chosen now counts.
        if (ask !== asked) {
            return;
        }

        loading.value = false;

        if (response?.ok) {
            bill.value = (await response.json()) as Bill;
            problem.value = null;

            return;
        }

        const answer = (await response?.json().catch(() => null)) as {
            message?: string;
        } | null;
        problem.value =
            answer?.message ??
            'The price could not be worked out. Check your connection and try again.';
    }

    return {
        bill,
        loading,
        problem,
        refresh: () => schedule(address()),
    };
}
