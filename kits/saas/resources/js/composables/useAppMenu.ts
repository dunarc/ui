import { Activity, Folder, Home, Plus } from '@dunarc/icons';
// @kit teams
import { Users } from '@dunarc/icons';
// @end
// @kit billing
import { CreditCard } from '@dunarc/icons';
// @end
import { usePage } from '@inertiajs/vue3';
import { computed, type ComputedRef } from 'vue';
import type { XNavGroup, XSidebarTab } from '@/components/x/sidebar';
import { useNewProject } from '@/composables/useNewProject';
import { activity, overview } from '@/routes';
import { index as projects, show as project } from '@/routes/projects';
// @kit billing
import { show as billingSettings } from '@/routes/settings';
// @end
// @kit teams
import { show as settingsPage } from '@/routes/settings';
// @end

/** The links of the side menu, and the tabs along the bottom of phones. Add a page to the menu here. */
export function useAppMenu(): {
    groups: ComputedRef<XNavGroup[]>;
    tabs: ComputedRef<XSidebarTab[]>;
    onTab: (tab: XSidebarTab) => void;
} {
    const page = usePage();
    const newProject = useNewProject();

    // @kit billing
    /* Billing in the side menu, for owners and admins, or the person who pays without teams. */
    const billingItem = computed(() => {
        const item = {
            label: 'Billing',
            href: billingSettings({ section: 'billing' }).url,
            icon: CreditCard,
        };

        return page.props.billing?.manage ? [item] : [];
    });

    // @end
    const groups = computed<XNavGroup[]>(() => {
        const menu = page.props.menu;
        const pinned = menu?.pinned ?? [];
        const workspace: XNavGroup = {
            label: 'Workspace',
            items: [
                {
                    label: 'Overview',
                    href: overview().url,
                    icon: Home,
                },
                {
                    label: 'Projects',
                    href: projects().url,
                    icon: Folder,
                    badge: menu?.projects || undefined,
                },
                // @kit teams
                {
                    label: 'Members',
                    href: settingsPage({ section: 'members' }).url,
                    icon: Users,
                    badge: page.props.team?.current.members || undefined,
                },
                // @end
                {
                    label: 'Activity',
                    href: activity().url,
                    icon: Activity,
                },
                // @kit billing
                ...billingItem.value,
                // @end
            ],
        };

        // Pinned projects, each with a square in its own colour.
        const pins: XNavGroup = {
            label: 'Pinned',
            items: pinned.map((item) => ({
                label: item.name,
                href: project({ project: item.key }).url,
                color: item.colour,
            })),
        };

        return pinned.length ? [workspace, pins] : [workspace];
    });

    // The plus opens the New project dialog, and You opens the menu with the account.
    const tabs = computed<XSidebarTab[]>(() => [
        {
            label: 'Overview',
            href: overview().url,
            icon: Home,
        },
        {
            label: 'Projects',
            href: projects().url,
            icon: Folder,
        },
        {
            label: 'New project',
            icon: Plus,
            primary: true,
        },
        {
            label: 'Activity',
            href: activity().url,
            icon: Activity,
        },
        {
            label: 'You',
            menu: true,
            avatar: {
                name: page.props.auth.user?.name ?? 'You',
                src: page.props.auth.user?.avatar,
            },
        },
    ]);

    function onTab(tab: XSidebarTab): void {
        if (tab.primary) {
            newProject.start();
        }
    }

    return { groups, tabs, onTab };
}
