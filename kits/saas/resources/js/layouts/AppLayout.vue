<script setup lang="ts">
import { Home, LogOut, Moon, Search, Sun } from '@dunarc/icons';
import { router, usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import AccountMenu from '@/components/AccountMenu.vue';
import AppBrand from '@/components/AppBrand.vue';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import {
    XCommandPalette,
    XSearchTrigger,
    type XCommandItem,
} from '@/components/x/command';
import {
    fromLaravel,
    useXNotifications,
    XNotificationAlerts,
    XNotificationBell,
} from '@/components/x/notifications';
import { XSidebar, type XNavGroup } from '@/components/x/sidebar';
import { useTheme } from '@/components/x/theme-toggle';
import { useXToast, XToaster } from '@/components/x/toast';
import { logout, overview } from '@/routes';
import { read } from '@/routes/notifications';

/* Every page after sign-in sits in this frame. A page names itself with defineOptions({ layout: { title } }). */
defineProps<{ title?: string }>();

const page = usePage();
const toast = useXToast();
const notifications = useXNotifications();
const { setPreference } = useTheme();

const sidebarOpen = ref(page.props.sidebarOpen);
const searching = ref(false);

const groups = computed<XNavGroup[]>(() => [
    {
        label: 'Workspace',
        items: [{ label: 'Overview', href: overview().url, icon: Home }],
    },
]);

const commands: XCommandItem[] = [
    {
        value: 'overview',
        label: 'Overview',
        group: 'Pages',
        icon: Home,
        href: overview().url,
    },
    { value: 'light', label: 'Use the light theme', group: 'Theme', icon: Sun },
    { value: 'dark', label: 'Use the dark theme', group: 'Theme', icon: Moon },
    { value: 'sign-out', label: 'Sign out', group: 'Account', icon: LogOut },
];

function run(item: XCommandItem): void {
    if (item.value === 'light' || item.value === 'dark') {
        setPreference(item.value);
    }

    if (item.value === 'sign-out') {
        router.post(logout().url);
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

// A message sent with a redirect shows once, as a toast.
watch(
    () => page.props.flash,
    (flash) => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);
        if (flash.warning) toast.warning(flash.warning);
        if (flash.info) toast.info(flash.info);
    },
    { immediate: true },
);
</script>

<template>
    <XSidebar v-model:open="sidebarOpen" :groups :current="page.url">
        <template #logo="{ collapsed }">
            <AppBrand :href="overview().url" :mark-only="collapsed" />
        </template>

        <template #header>
            <XBreadcrumb
                class="min-w-0"
                :items="[
                    { title: page.props.name, href: overview().url },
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
    <XNotificationAlerts />
    <XToaster />
</template>
