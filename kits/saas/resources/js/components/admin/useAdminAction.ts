import { router } from '@inertiajs/vue3';
import { useXToast } from '@/components/x/toast';
import type { RouteDefinition } from '@/wayfinder';

/**
 * Runs a button's action in the owner admin, such as Send a password reset link. Its success shows as the page's
 * toast; a refusal with no field to show it under, such as removing the app owner, shows as an error toast.
 */
export function useAdminAction(): (
    route: RouteDefinition<'post' | 'delete'>,
    data?: Record<string, string>,
) => void {
    const toast = useXToast();

    return (route, data = {}) =>
        router.visit(route.url, {
            method: route.method,
            data,
            preserveScroll: true,
            onError: (errors) => {
                const [message] = Object.values(errors);

                if (message) {
                    toast.error(message);
                }
            },
        });
}
