<script setup lang="ts">
import { Activity, Folder, Home, Plus, Search } from '@dunarc/icons';
// @kit teams
import { Users } from '@dunarc/icons';
// @end
// @kit billing
import { CreditCard } from '@dunarc/icons';
// @end
import { router, usePage } from '@inertiajs/vue3';
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import AccountMenu from '@/components/AccountMenu.vue';
// @kit admin
import ImpersonationBar from '@/components/admin/ImpersonationBar.vue';
// @end
import AppBrand from '@/components/AppBrand.vue';
// @kit billing
import PastDueBanner from '@/components/billing/PastDueBanner.vue';
// @kit !billing:stripe
import PaymentOverlay from '@/components/billing/PaymentOverlay.vue';
// @end
// @end
import NewProjectDialog from '@/components/projects/NewProjectDialog.vue';
// @kit teams
import CreateTeamDialog from '@/components/teams/CreateTeamDialog.vue';
import TeamSwitcher from '@/components/teams/TeamSwitcher.vue';
// @end
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import { XCommandPalette, XSearchTrigger } from '@/components/x/command';
import { XConfirmPopupHost } from '@/components/x/confirm-popup';
// @kit billing
// @kit teams
import { XLink } from '@/components/x/link';
// @end
import { XProgress } from '@/components/x/progress';
// @end
import {
    fromLaravel,
    useXNotifications,
    XNotificationAlerts,
    XNotificationBell,
} from '@/components/x/notifications';
import type { XNotificationAction } from '@/components/x/notifications';
import {
    XSidebar,
    type XNavGroup,
    type XSidebarTab,
} from '@/components/x/sidebar';
import { useXToast, XToaster } from '@/components/x/toast';
import { useAppCommands } from '@/composables/useAppCommands';
import { useAppShortcuts } from '@/composables/useAppShortcuts';
import { useNewProject } from '@/composables/useNewProject';
import { activity, overview } from '@/routes';
// @kit billing
// @kit teams
import { plans } from '@/routes/billing';
// @end
import { show as billingSettings } from '@/routes/settings';
// @end
import { read } from '@/routes/notifications';
import { index as projects, show as project } from '@/routes/projects';
// @kit teams
import { show as settingsPage } from '@/routes/settings';
// @end
import type { Flash } from '@/types';

/*
 * Every page after sign-in sits in this frame. A page names itself with defineOptions({ layout: { title } }),
 * or with setLayoutProps({ title, trail }) when the name comes from its props, such as a project's.
 */
withDefaults(
    defineProps<{
        title?: string;
        /** Links between the workspace and the title, such as Projects on a project's page. */
        trail?: { title: string; href: string }[];
    }>(),
    {
        title: undefined,
        trail: () => [],
    },
);

const page = usePage();
const toast = useXToast();
const notifications = useXNotifications();
const { commands, run } = useAppCommands();
const newProject = useNewProject();

useAppShortcuts();

// Fetched the first time settings open, so other pages load without it.
const SettingsDialog = defineAsyncComponent(
    () => import('@/components/settings/SettingsDialog.vue'),
);

// From the cookie, read on the server for each page, so the server and the browser draw the same width.
const sidebarOpen = ref(page.props.sidebarOpen);

/** The first step of the breadcrumb, and the classes of the breadcrumb itself. */
const home = computed(() => {
    let name = page.props.name;
    // @kit teams
    // With teams, the team that is open. Phones show its switcher in the header instead.
    name = page.props.team?.current.name ?? name;
    // @end

    return name;
});
// @kit billing
// @kit teams
/* The seats card at the bottom of the side menu, for owners and admins while the plan counts people. */
const seats = computed(() => {
    const current = page.props.team?.current;
    const runs = current?.role === 'owner' || current?.role === 'admin';

    return runs ? (current?.seats ?? null) : null;
});
const seatsLeft = computed(() => {
    const left = seats.value?.left ?? 0;
    const unit = seats.value?.perSeat ? 'seat' : 'place';

    return left === 0
        ? `No ${unit}s left`
        : `${left} ${left === 1 ? unit : `${unit}s`} left`;
});
// @end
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
let crumbs = 'min-w-0';
// @kit teams
crumbs = 'min-w-0 max-lg:hidden';
// @end
const searching = ref(false);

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

// Along the bottom of phones. The plus opens the New project dialog, and You opens the menu with the account.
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

// Notifications that come with the page fill the bell without a sound.
watch(
    () => page.props.notifications,
    (rows) => notifications.set(rows.map(fromLaravel)),
    { immediate: true },
);

/** The bell's buttons, such as Add to project on a request to join. Each one names its own address. */
function answer(action: XNotificationAction): void {
    const { url, method } = action as XNotificationAction & {
        url?: string;
        method?: 'post' | 'delete';
    };

    if (url) {
        router.visit(url, {
            method: method ?? 'post',
            preserveScroll: true,
        });
    }
}

function markAllRead(): void {
    router.post(read().url, {}, { preserveScroll: true });
}

/** "Brand refresh was deleted", with Undo for a few seconds. */
function undoToast(undo: NonNullable<Flash['undo']>): void {
    toast.success(undo.message, {
        countdown: true,
        action: {
            label: 'Undo',
            onClick: () =>
                router.visit(undo.url, {
                    method: undo.method,
                    data: undo.data ?? {},
                    preserveScroll: true,
                }),
        },
    });
}

// A message sent with a redirect shows once, as a toast.
watch(
    () => page.props.flash,
    (flash) => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);
        if (flash.warning) toast.warning(flash.warning);
        if (flash.info) toast.info(flash.info);
        if (flash.undo) undoToast(flash.undo);
    },
    { immediate: true },
);
</script>

<template>
    <XSidebar
        v-model:open="sidebarOpen"
        :groups
        :tabs
        :current="page.url"
        @tab="onTab"
    >
        <!-- @kit admin -->
        <template v-if="page.props.impersonating" #top>
            <ImpersonationBar :impersonating="page.props.impersonating" />
        </template>

        <!-- @end -->
        <!-- @kit billing -->
        <template v-if="page.props.billing?.failed" #banner>
            <PastDueBanner :failed="page.props.billing.failed" />
        </template>

        <!-- @end -->
        <template #logo="{ collapsed }">
            <AppBrand :href="overview().url" :mark-only="collapsed" />
        </template>

        <!-- @kit teams -->
        <template #switcher="{ collapsed }">
            <TeamSwitcher :collapsed />
        </template>

        <!-- @end -->
        <template #header>
            <!-- @kit teams -->
            <div class="min-w-0 lg:hidden"><TeamSwitcher sheet /></div>
            <!-- @end -->
            <XBreadcrumb
                :class="crumbs"
                :items="[
                    { title: home, href: overview().url },
                    ...trail,
                    { title: title ?? '' },
                ]"
            />
            <div class="ml-auto flex items-center gap-2">
                <XSearchTrigger
                    label="Search or jump to…"
                    class="hidden w-75 md:flex"
                    @click="searching = true"
                />
                <XButton
                    icon
                    severity="secondary"
                    scheme="outline"
                    class="md:hidden"
                    aria-label="Search or jump to"
                    @click="searching = true"
                >
                    <Search class="size-4.5" />
                </XButton>
                <XNotificationBell @read-all="markAllRead" @action="answer" />
            </div>
        </template>

        <slot />

        <template #footer="{ collapsed }">
            <!-- @kit billing -->
            <!-- @kit teams -->
            <section
                v-if="seats && !collapsed"
                aria-labelledby="seats-title"
                class="mb-3 flex flex-col gap-2.5 rounded-card border border-border bg-card p-3.5"
            >
                <div class="flex items-baseline justify-between">
                    <h2 id="seats-title" class="text-[0.8125rem] font-medium">
                        {{ seats.perSeat ? 'Seats' : 'Members' }}
                    </h2>
                    <span class="font-mono text-xs text-muted-foreground"
                        >{{ seats.taken }} / {{ seats.limit }}</span
                    >
                </div>
                <XProgress
                    variant="blocks"
                    :value="seats.taken"
                    :max="seats.limit"
                    :label="`${seats.taken} of ${seats.limit} ${seats.perSeat ? 'seats' : 'places'} taken`"
                />
                <span
                    class="flex items-center justify-between gap-2 text-xs text-muted-foreground"
                >
                    <span
                        >{{ seatsLeft }} on
                        {{ page.props.team?.current.plan }}</span
                    >
                    <XLink
                        :href="plans().url"
                        class="font-medium text-primary-ink hover:underline"
                        >Manage plan</XLink
                    >
                </span>
            </section>
            <!-- @end -->
            <!-- @end -->
            <AccountMenu :collapsed />
        </template>
    </XSidebar>

    <XCommandPalette
        v-model:open="searching"
        :items="commands"
        placeholder="Search or jump to…"
        @select="run"
    />
    <SettingsDialog
        v-if="page.props.settings"
        :settings="page.props.settings"
    />
    <NewProjectDialog />
    <!-- @kit teams -->
    <CreateTeamDialog />
    <!-- @end -->
    <!-- @kit !billing:stripe -->
    <PaymentOverlay />
    <!-- @end -->
    <XConfirmPopupHost />
    <XNotificationAlerts />
    <XToaster />
</template>
