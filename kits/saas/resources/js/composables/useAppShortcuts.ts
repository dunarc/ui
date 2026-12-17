import { router } from '@inertiajs/vue3';
import { onBeforeUnmount, onMounted } from 'vue';
import { useAppearance } from '@/composables/useAppearance';
import { useNewProject } from '@/composables/useNewProject';
import { useSettings } from '@/composables/useSettings';
import { overview } from '@/routes';
import { index as projects } from '@/routes/projects';

/**
 * The keys Settings › Shortcuts lists, on every page after sign-in. ⌘K is XCommandPalette's own, and ⌘S the save bar's.
 * Add a "Go to" key here when you add a page to the side menu, and list it in shortcuts.ts.
 */
export function useAppShortcuts(): void {
    const settings = useSettings();
    const { appearance, set } = useAppearance();
    const newProject = useNewProject();

    /** G, waiting for the second key of "G then O". */
    let goTo = 0;

    const pages: Record<string, () => string> = {
        o: () => overview().url,
        p: () => projects().url,
    };

    function typing(target: EventTarget | null): boolean {
        const element = target as HTMLElement | null;

        return Boolean(
            element?.closest?.(
                'input, textarea, select, [contenteditable=""], [contenteditable="true"]',
            ),
        );
    }

    /** A dialog, menu or popover is open, so plain letters belong to it. */
    const overlayOpen = () =>
        Boolean(
            document.querySelector(
                '[role="dialog"], [role="menu"], [role="listbox"]',
            ),
        );

    function onKeydown(event: KeyboardEvent): void {
        if (event.defaultPrevented || event.altKey) {
            return;
        }

        const command = event.metaKey || event.ctrlKey;
        const key = event.key.toLowerCase();

        if (command && !event.shiftKey && key === ',') {
            event.preventDefault();
            settings.open();

            return;
        }

        if (command && event.shiftKey && key === 'l') {
            event.preventDefault();
            const dark =
                appearance.theme === 'dark' ||
                (appearance.theme === 'system' &&
                    document.documentElement.classList.contains('dark'));
            void set({ theme: dark ? 'light' : 'dark' });

            return;
        }

        if (command || typing(event.target) || overlayOpen()) {
            return;
        }

        if (event.key === '?') {
            event.preventDefault();
            settings.open('shortcuts');

            return;
        }

        if (key === 'c' && !event.shiftKey && !goTo) {
            event.preventDefault();
            newProject.start();

            return;
        }

        if (goTo && Date.now() - goTo < 1500 && pages[key]) {
            event.preventDefault();
            goTo = 0;
            router.visit(pages[key]());

            return;
        }

        goTo = key === 'g' && !event.shiftKey ? Date.now() : 0;
    }

    onMounted(() => window.addEventListener('keydown', onKeydown));
    onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
}
