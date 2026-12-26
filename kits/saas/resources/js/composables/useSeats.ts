import { usePage } from '@inertiajs/vue3';
import { computed, type ComputedRef } from 'vue';
import type { TeamSeats } from '@/types';

/** The seats card at the bottom of the side menu, for owners and admins while the plan counts people. */
export function useSeats(): {
    seats: ComputedRef<TeamSeats | null>;
    left: ComputedRef<string>;
} {
    const page = usePage();

    const seats = computed(() => {
        const current = page.props.team?.current;
        const runs = current?.role === 'owner' || current?.role === 'admin';

        return runs ? (current?.seats ?? null) : null;
    });

    /** "2 seats left", or "No places left" on a plan with a member limit. */
    const left = computed(() => {
        const count = seats.value?.left ?? 0;
        const unit = seats.value?.perSeat ? 'seat' : 'place';

        return count === 0
            ? `No ${unit}s left`
            : `${count} ${count === 1 ? unit : `${unit}s`} left`;
    });

    return { seats, left };
}
