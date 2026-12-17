import { Folder, Home, LogOut, Moon, Plus, Settings, Sun } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { useModifierKey, type XCommandItem } from '@/components/x/command';
import { useAppearance } from '@/composables/useAppearance';
import { useNewProject } from '@/composables/useNewProject';
import { useSettings } from '@/composables/useSettings';
import { logout, overview } from '@/routes';
import { index as projects } from '@/routes/projects';

/**
 * What ⌘K finds: pages to jump to and things to do. The app shell and the 404 page share it.
 * Add a page here when you add one to the side menu.
 */
export function useAppCommands(): {
    commands: XCommandItem[];
    run: (item: XCommandItem) => void;
} {
    const { set } = useAppearance();
    const settings = useSettings();
    const mod = useModifierKey();
    const newProject = useNewProject();

    const commands: XCommandItem[] = [
        {
            value: 'overview',
            label: 'Overview',
            group: 'Pages',
            icon: Home,
            href: overview().url,
        },
        {
            value: 'projects',
            label: 'Projects',
            group: 'Pages',
            icon: Folder,
            href: projects().url,
        },
        {
            value: 'new-project',
            label: 'New project',
            group: 'Projects',
            icon: Plus,
            shortcut: ['C'],
        },
        {
            value: 'light',
            label: 'Use the light theme',
            group: 'Theme',
            icon: Sun,
        },
        {
            value: 'dark',
            label: 'Use the dark theme',
            group: 'Theme',
            icon: Moon,
        },
        {
            value: 'settings',
            label: 'Open settings',
            group: 'Account',
            icon: Settings,
            get shortcut() {
                return [mod.value, ','];
            },
        },
        {
            value: 'sign-out',
            label: 'Sign out',
            group: 'Account',
            icon: LogOut,
        },
    ];

    function run(item: XCommandItem): void {
        if (item.value === 'light' || item.value === 'dark') {
            void set({ theme: item.value });
        }

        if (item.value === 'new-project') {
            newProject.start();
        }

        if (item.value === 'settings') {
            settings.open();
        }

        if (item.value === 'sign-out') {
            router.post(logout().url);
        }
    }

    return { commands, run };
}
