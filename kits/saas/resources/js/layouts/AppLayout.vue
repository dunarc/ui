<script setup lang="ts">
import { Activity, Folder, Home, Plus, Search } from '@dunarc/icons';
import { router, usePage } from '@inertiajs/vue3';
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import AccountMenu from '@/components/AccountMenu.vue';
import AppBrand from '@/components/AppBrand.vue';
import NewProjectDialog from '@/components/projects/NewProjectDialog.vue';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import { XCommandPalette, XSearchTrigger } from '@/components/x/command';
import { XConfirmPopupHost } from '@/components/x/confirm-popup';
import {
    fromLaravel,
    useXNotifications,
    XNotificationAlerts,
    XNotificationBell,
} from '@/components/x/notifications';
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
import { read } from '@/routes/notifications';
import { index as projects, show as project } from '@/routes/projects';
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
    { title: undefined, trail: () => [] },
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

const sidebarOpen = ref(page.props.sidebarOpen);
const searching = ref(false);

const groups = computed<XNavGroup[]>(() => {
    const menu = page.props.menu;
    const pinned = menu?.pinned ?? [];
    const workspace: XNavGroup = {
        label: 'Workspace',
        items: [
            { label: 'Overview', href: overview().url, icon: Home },
            {
                label: 'Projects',
                href: projects().url,
                icon: Folder,
                badge: menu?.projects || undefined,
            },
            { label: 'Activity', href: activity().url, icon: Activity },
        ],
    };

    // Pinned projects, each with a square in its own colour.
    const pins: XNavGroup = {
        label: 'Pinned',
        items: pinned.map((item) => ({
            label: item.name,
            href: project(item.key).url,
            color: item.colour,
        })),
    };

    return pinned.length ? [workspace, pins] : [workspace];
});

// Along the bottom of phones. The plus opens the New project dialog, and You opens the menu with the account.
const tabs = computed<XSidebarTab[]>(() => [
    { label: 'Overview', href: overview().url, icon: Home },
    { label: 'Projects', href: projects().url, icon: Folder },
    { label: 'New project', icon: Plus, primary: true },
    { label: 'Activity', href: activity().url, icon: Activity },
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
        <template #logo="{ collapsed }">
            <AppBrand :href="overview().url" :mark-only="collapsed" />
        </template>

        <template #header>
            <XBreadcrumb
                class="min-w-0"
                :items="[
                    { title: page.props.name, href: overview().url },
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
                <XNotificationBell @read-all="markAllRead" />
            </div>
        </template>

        <slot />

        <template #footer="{ collapsed }">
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
    <XConfirmPopupHost />
    <XNotificationAlerts />
    <XToaster />
</template>
