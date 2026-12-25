import { router } from '@inertiajs/vue3';
import { reactive, ref } from 'vue';
import { useXToast } from '@/components/x/toast';
import { store } from '@/routes/demo';

export type DemoState = 'ready' | 'loading' | 'done';

type Progress = {
    step: 'projects' | 'activity' | 'finished';
    done: number;
    total: number;
};

/**
 * The shortest time each step stays on the card. The data saves in about a second, so the steps would
 * otherwise flash past. Only the card waits: everything shown is already saved.
 */
const STEP_TIME = 600;

/** Waits a little after each line, so a step's lines together take at least STEP_TIME. */
function hold(step: Progress): Promise<void> {
    const wait =
        step.step === 'finished' ? 0 : STEP_TIME / Math.max(1, step.total);

    return new Promise((resolve) => setTimeout(resolve, wait));
}

/** Laravel's CSRF cookie, which it accepts back as a header. */
function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);

    return match ? decodeURIComponent(match[1] ?? '') : '';
}

/**
 * Loads the demo data and follows it step by step. The server sends one line of JSON after each step,
 * which Inertia's own requests cannot read as they arrive, so this one uses fetch.
 */
export function useDemoData() {
    const toast = useXToast();
    const state = ref<DemoState>('ready');
    const progress = reactive({
        projects: 0,
        activity: 0,
        total: 0,
    });

    function take(line: Progress): void {
        progress.total = line.total;

        if (line.step === 'finished') {
            progress.projects = line.total;
            progress.activity = line.total;
        } else {
            progress[line.step] = line.done;
        }
    }

    async function load(): Promise<void> {
        state.value = 'loading';
        Object.assign(progress, {
            projects: 0,
            activity: 0,
            total: 0,
        });

        try {
            const response = await fetch(store.url(), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/x-ndjson',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': xsrfToken(),
                },
            });

            if (!response.ok || !response.body) {
                throw new Error(`The server answered ${response.status}.`);
            }

            const reader = response.body
                .pipeThrough(new TextDecoderStream())
                .getReader();
            let buffer = '';

            for (;;) {
                const { value, done } = await reader.read();

                if (done) break;

                buffer += value;
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';

                for (const line of lines.filter((text) => text.trim() !== '')) {
                    const step = JSON.parse(line) as Progress;

                    take(step);
                    await hold(step);
                }
            }

            // The overview fills in behind the card, which then says it is done.
            router.reload({ onFinish: () => (state.value = 'done') });
        } catch {
            // Whatever was saved before it stopped shows, with the strip that removes it.
            state.value = 'ready';
            router.reload();
            toast.error(
                'The demo data could not be loaded. Try php artisan app:demo:load instead.',
            );
        }
    }

    return {
        state,
        progress,
        load,
        close: () => (state.value = 'ready'),
    };
}
