<script setup lang="ts">
import {
    ArrowLeft,
    Building,
    CreditCard,
    LayoutDashboard,
    ScrollText,
    Search,
    Users,
} from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import AdminSearch from '@/components/admin/AdminSearch.vue';
import AccountMenu from '@/components/AccountMenu.vue';
import AppBrand from '@/components/AppBrand.vue';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import { XSearchTrigger } from '@/components/x/command';
import { XConfirmPopupHost } from '@/components/x/confirm-popup';
import { XSidebar, type XNavGroup } from '@/components/x/sidebar';
import { useXToast, XToaster } from '@/components/x/toast';
// @kit dashboard-layout:floating
// @kit dashboard-layout:sidebar
import { floating } from '@/lib/preview';
// @end
// @end
import { audit, home } from '@/routes/admin';
// @kit billing
import { index as payments } from '@/routes/admin/payments';
// @end
// @kit teams
import { index as teams } from '@/routes/admin/teams';
// @end
import { index as users } from '@/routes/admin/users';
import type { AdminFrame } from '@/types/admin';

/*
 * The owner admin's frame: its own side menu marked Admin, with Back to the app, what needs a look and how the system
 * is doing. EnsureAdmin shares the `admin` prop it reads. Pages name themselves as in AppLayout.
 */
withDefaults(
    defineProps<{
        title?: string;
        /** Links between Admin and the title, such as Users on a person's page. */
        trail?: { title: string; href: string }[];
    }>(),
    {
        title: undefined,
        trail: () => [],
    },
);

const page = usePage();
const toast = useXToast();
// From the cookie, read on the server for each page, so the server and the browser draw the same width.
const sidebarOpen = ref(page.props.sidebarOpen);
const searching = ref(false);
const frame = computed(() => page.props.admin as AdminFrame);
// @kit dashboard-layout:floating
// + const variant = 'floating';
// + const headerClass = 'md:px-2';
// @kit dashboard-layout:sidebar
// One app never has both layouts, so these lines are only in the kit's own repo.
const variant = floating ? 'floating' : 'default';
const headerClass = floating ? 'md:px-2' : '';
// @end
// @else
// + const variant = 'default';
// + const headerClass = '';
// @end

let searchLabel = 'Search users…';
// @kit teams
searchLabel = 'Search users and teams…';
// @end
// @kit billing
searchLabel = 'Search users and payments…';
// @kit teams
searchLabel = 'Search users, teams and payments…';
// @end
// @end

const groups = computed<XNavGroup[]>(() => {
    const manage: XNavGroup = {
        label: 'Manage',
        items: [
            {
                label: 'Overview',
                href: home().url,
                icon: LayoutDashboard,
            },
            {
                label: 'Users',
                href: users().url,
                icon: Users,
                badge: frame.value.counts.users.toLocaleString(),
            },
            // @kit teams
            {
                label: 'Teams',
                href: teams().url,
                icon: Building,
                badge: frame.value.counts.teams.toLocaleString(),
            },
            // @end
            // @kit billing
            {
                label: 'Payments',
                href: payments().url,
                icon: CreditCard,
            },
            // @end
            {
                label: 'Audit log',
                href: audit().url,
                icon: ScrollText,
            },
        ],
    };
    const needs: XNavGroup = {
        label: 'Needs a look',
        items: [
            // @kit billing
            {
                label: 'Failed payments',
                href: payments({ query: { show: 'failed' } }).url,
                dot: 'var(--color-destructive)',
                badge: frame.value.needs.failed.toLocaleString(),
            },
            // @kit teams
            {
                label: 'Trials ending soon',
                href: teams({ query: { show: 'trial' } }).url,
                dot: 'var(--color-warning)',
                badge: frame.value.needs.trials.toLocaleString(),
            },
            // @end
            // @end
            {
                label: 'Unverified emails',
                href: users({ query: { show: 'unconfirmed' } }).url,
                dot: 'var(--color-border-strong)',
                badge: frame.value.needs.unconfirmed.toLocaleString(),
            },
        ],
    };

    return [manage, needs];
});

/** "2 h ago" for the last deploy. */
function ago(iso: string): string {
    const minutes = Math.max(
        0,
        Math.round((Date.now() - Date.parse(iso)) / 60000),
    );

    if (minutes < 60) {
        return `${minutes} min ago`;
    }

    const hours = Math.round(minutes / 60);

    return hours < 48 ? `${hours} h ago` : `${Math.round(hours / 24)} days ago`;
}

const system = computed(() => {
    const { waiting, failed, deployedAt, webhooks } = frame.value.system;
    const lines: { label: string; value: string }[] = [];

    if (waiting !== null) {
        lines.push({
            label: 'Queue',
            value: `${waiting.toLocaleString()} waiting`,
        });
    }

    if (failed !== null) {
        lines.push({ label: 'Failed jobs', value: failed.toLocaleString() });
    }

    if (webhooks !== null) {
        lines.push({
            label: 'Failed webhooks',
            value: webhooks.toLocaleString(),
        });
    }

    if (deployedAt) {
        lines.push({ label: 'Last deploy', value: ago(deployedAt) });
    }

    return { lines, healthy: !failed && !webhooks };
});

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
    <XSidebar v-model:open="sidebarOpen" :variant :groups :current="page.url">
        <template #logo="{ collapsed }">
            <span class="flex items-center gap-2.5">
                <AppBrand :href="home().url" :mark-only="collapsed" />
                <span
                    v-if="!collapsed"
                    class="grid h-5.5 place-items-center rounded-md bg-foreground px-2 text-[0.71875rem] font-semibold tracking-wide text-background"
                    >Admin</span
                >
            </span>
        </template>

        <template #switcher="{ collapsed }">
            <XButton
                as-child
                severity="neutral"
                scheme="outline"
                :icon="collapsed"
                :block="!collapsed"
                :class="!collapsed && 'justify-start'"
                :aria-label="collapsed ? 'Back to the app' : undefined"
            >
                <a :href="frame.back">
                    <ArrowLeft class="size-4" />
                    <span v-if="!collapsed">Back to the app</span>
                </a>
            </XButton>
        </template>

        <template #header>
            <div
                :class="['flex min-w-0 flex-1 items-center gap-3', headerClass]"
            >
                <XBreadcrumb
                    class="min-w-0"
                    :items="[
                        { title: 'Admin', href: home().url },
                        ...trail,
                        { title: title ?? '' },
                    ]"
                />
                <div class="ml-auto flex items-center gap-2">
                    <XSearchTrigger
                        :label="searchLabel"
                        class="hidden w-84 md:flex"
                        @click="searching = true"
                    />
                    <XButton
                        icon
                        severity="secondary"
                        scheme="outline"
                        class="md:hidden"
                        :aria-label="searchLabel"
                        @click="searching = true"
                    >
                        <Search class="size-4.5" />
                    </XButton>
                </div>
            </div>
        </template>

        <slot />

        <template #footer="{ collapsed }">
            <section
                v-if="system.lines.length && !collapsed"
                aria-labelledby="system-title"
                class="mb-3 flex flex-col gap-2.5 rounded-card border border-border bg-card p-3.5 text-[0.78125rem]"
            >
                <h2
                    id="system-title"
                    class="flex items-center gap-2 text-[0.8125rem] font-medium"
                >
                    <span
                        :class="[
                            'size-2 rounded-full',
                            system.healthy ? 'bg-success' : 'bg-destructive',
                        ]"
                        aria-hidden="true"
                    />
                    {{
                        system.healthy
                            ? 'Everything is running'
                            : 'Some jobs failed'
                    }}
                </h2>
                <dl class="flex flex-col gap-2">
                    <div
                        v-for="line in system.lines"
                        :key="line.label"
                        class="flex justify-between text-muted-foreground"
                    >
                        <dt>{{ line.label }}</dt>
                        <dd class="font-mono text-foreground/80">
                            {{ line.value }}
                        </dd>
                    </div>
                </dl>
            </section>
            <AccountMenu :collapsed :subtitle="frame.me.role" />
        </template>
    </XSidebar>

    <AdminSearch v-model:open="searching" />
    <XConfirmPopupHost />
    <XToaster />
</template>
