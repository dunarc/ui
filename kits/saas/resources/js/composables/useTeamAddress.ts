import { ref, watch, type Ref } from 'vue';
import { address } from '@/routes/teams';

/** "Halcyon Studio" → "halcyon-studio", as the server makes addresses. */
export function slugFor(name: string): string {
    return name
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
        .replace(/-+$/, '');
}

/**
 * Asks the server, a moment after typing stops, whether a team address can be used. `team` is the team
 * being renamed, whose own address is free for it.
 */
export function useTeamAddress(
    slug: () => string,
    team?: () => string | undefined,
): {
    checking: Ref<boolean>;
    problem: Ref<string | null>;
    status: Ref<{ label: string; tone: 'success' } | null>;
} {
    const checking = ref(false);
    const problem = ref<string | null>(null);
    const status = ref<{ label: string; tone: 'success' } | null>(null);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let asked = 0;

    watch(
        slug,
        (value) => {
            clearTimeout(timer);
            status.value = null;
            problem.value = null;

            if (!value || value === team?.()) {
                checking.value = false;

                return;
            }

            checking.value = true;
            timer = setTimeout(() => void check(value), 350);
        },
        { immediate: true },
    );

    async function check(value: string): Promise<void> {
        const ask = ++asked;
        const response = await fetch(
            address.url({
                query: {
                    slug: value,
                    team: team?.(),
                },
            }),
            {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            },
        );

        // Only the answer for what is typed now counts.
        if (ask !== asked) {
            return;
        }

        checking.value = false;

        if (!response.ok) {
            return;
        }

        const answer = (await response.json()) as {
            available: boolean;
            message: string | null;
        };
        problem.value = answer.available ? null : answer.message;

        if (answer.available) {
            status.value = {
                label: 'Available',
                tone: 'success',
            };
        } else {
            status.value = null;
        }
    }

    return { checking, problem, status };
}
