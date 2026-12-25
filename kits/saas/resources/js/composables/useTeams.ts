import { router, usePage } from '@inertiajs/vue3';
import { ref } from 'vue';
import { overview } from '@/routes';
import type { TeamSwitcher } from '@/types';

const creating = ref(false);

/**
 * The teams of the signed-in person: the one open, the others, and the Create a team dialog.
 * Opening another team goes to its overview, at its own address.
 */
export function useTeams(): {
    creating: typeof creating;
    create: () => void;
    open: (slug: string) => void;
    current: () => TeamSwitcher['current'] | null;
    teams: () => TeamSwitcher['teams'];
} {
    const page = usePage();

    function open(slug: string): void {
        if (slug !== page.props.team?.current.slug) {
            router.visit(overview({ team: slug }).url);
        }
    }

    return {
        creating,
        create: () => (creating.value = true),
        open,
        current: () => page.props.team?.current ?? null,
        teams: () => page.props.team?.teams ?? [],
    };
}

/** "8 members", or "Just you". */
export function memberCount(count: number): string {
    return count === 1 ? 'Just you' : `${count} members`;
}
