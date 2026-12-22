import { router, usePage } from '@inertiajs/vue3';
import { show } from '@/routes/settings';

/**
 * Opens the settings dialog over the page that is open now. Each section has its own address, such as
 * /settings/profile, so links and the back button work. The server draws this page again behind it.
 */
export function useSettings(): {
    open: (section?: string) => void;
    close: () => void;
} {
    const page = usePage();

    function open(section = 'profile'): void {
        router.visit(show({ section: section }).url, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    /** Back to the page behind, without asking the server again. */
    function close(): void {
        const settings = page.props.settings;

        if (!settings) {
            return;
        }

        router.push({
            url: settings.from,
            props: (props) => ({
                ...props,
                settings: undefined,
            }),
            preserveState: true,
            preserveScroll: true,
        });
    }

    return { open, close };
}
