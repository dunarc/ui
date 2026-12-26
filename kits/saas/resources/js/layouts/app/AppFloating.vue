<script setup lang="ts">
import { LogOut, Moon, Search, Settings, Sun } from '@dunarc/icons';
import { router, usePage } from '@inertiajs/vue3';
import { ref } from 'vue';
// @kit teams
import { computed } from 'vue';
// @end
import AccountMenu from '@/components/AccountMenu.vue';
// @kit admin
import ImpersonationBar from '@/components/admin/ImpersonationBar.vue';
// @end
import AppBrand from '@/components/AppBrand.vue';
import AppDialogs from '@/components/AppDialogs.vue';
import AppNotifications from '@/components/AppNotifications.vue';
// @kit billing
import PastDueBanner from '@/components/billing/PastDueBanner.vue';
// @end
// @kit teams
import TeamSwitcher from '@/components/teams/TeamSwitcher.vue';
// @end
import { XAvatar } from '@/components/x/avatar';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import { XSearchTrigger } from '@/components/x/command';
// @kit billing
// @kit teams
import { XLink } from '@/components/x/link';
import { XProgress } from '@/components/x/progress';
// @end
// @end
import { XSidebar } from '@/components/x/sidebar';
import { useAppearance } from '@/composables/useAppearance';
import { useAppMenu } from '@/composables/useAppMenu';
// @kit billing
// @kit teams
import { useSeats } from '@/composables/useSeats';
// @end
// @end
import { useSettings } from '@/composables/useSettings';
import { logout, overview } from '@/routes';
// @kit billing
// @kit teams
import { plans } from '@/routes/billing';
// @end
// @end

/*
 * Every page after sign-in sits in this frame. A page names itself with defineOptions({ layout: { title } }),
 * or with setLayoutProps({ title, trail }) when the name comes from its props, such as a project's. A page with a
 * trail shows its own heading, and the others get theirs here.
 */
withDefaults(
    defineProps<{
        title?: string;
        /** A line under the title. */
        summary?: string;
        /** Links before the title, such as Projects on a project's page. They take the place of the large title. */
        trail?: { title: string; href: string }[];
    }>(),
    {
        title: undefined,
        summary: undefined,
        trail: () => [],
    },
);

const page = usePage();
const { groups, tabs, onTab } = useAppMenu();
// @kit billing
// @kit teams
const { seats, left: seatsLeft } = useSeats();
// @end
// @end

// From the cookie, read on the server for each page, so the server and the browser draw the same width.
const sidebarOpen = ref(page.props.sidebarOpen);
const searching = ref(false);

const { set } = useAppearance();
const settings = useSettings();

/** Light or dark, saved on the account. The account menu also has "Same as this device". */
function switchTheme(): void {
    const dark = document.documentElement.classList.contains('dark');

    void set({ theme: dark ? 'light' : 'dark' });
}

// @kit teams

/** Under the person's name: owner, admin or member. */
const role = computed(() => page.props.team?.current.role);
// @end
</script>

<template>
    <XSidebar
        v-model:open="sidebarOpen"
        variant="floating"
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
            <div
                class="[&_.x-avatar]:bg-card [&>button]:border-transparent [&>button]:bg-muted"
            >
                <TeamSwitcher :collapsed />
            </div>
        </template>

        <!-- @end -->
        <template #header>
            <div
                class="mx-auto flex w-full max-w-330 items-start gap-3 md:items-center md:px-2 lg:gap-5"
            >
                <XBreadcrumb
                    v-if="trail.length"
                    class="min-w-0 flex-1 max-md:self-center"
                    :items="[...trail, { title: title ?? '' }]"
                />
                <div v-else class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <h1
                        class="text-[1.4375rem] leading-tight font-semibold tracking-[-0.03em] md:text-[1.625rem]"
                    >
                        {{ title }}
                    </h1>
                    <p v-if="summary" class="text-sm text-muted-foreground">
                        {{ summary }}
                    </p>
                </div>
                <div class="flex shrink-0 items-center gap-2">
                    <XSearchTrigger
                        label="Search or jump to…"
                        class="hidden h-11 w-50 rounded-full bg-card md:flex xl:w-62"
                        @click="searching = true"
                    />
                    <XButton
                        icon
                        severity="secondary"
                        shape="pill"
                        class="size-11 md:hidden"
                        aria-label="Search or jump to"
                        @click="searching = true"
                    >
                        <Search class="size-4.5" />
                    </XButton>
                    <AppNotifications
                        dot
                        class="size-11 rounded-full bg-card"
                    />
                    <XButton
                        icon
                        severity="secondary"
                        shape="pill"
                        class="size-11 max-lg:hidden"
                        aria-label="Switch between light and dark"
                        @click="switchTheme"
                    >
                        <Moon class="size-4.5 dark:hidden" />
                        <Sun class="size-4.5 not-dark:hidden" />
                    </XButton>
                    <div class="max-lg:hidden">
                        <AccountMenu side="bottom" align="end">
                            <template #trigger="{ user, label }">
                                <XButton
                                    severity="secondary"
                                    shape="pill"
                                    class="h-11 gap-2.5 pr-1 pl-1 xl:pr-4"
                                    :aria-label="label"
                                >
                                    <XAvatar
                                        :name="user.name"
                                        :src="user.avatar"
                                        size="sm"
                                        class="size-8.5"
                                        colorful
                                        decorative
                                    />
                                    <span
                                        class="flex max-w-36 min-w-0 flex-col text-left leading-tight max-xl:hidden"
                                    >
                                        <span
                                            class="truncate text-[0.84375rem] font-semibold"
                                            >{{ user.name }}</span
                                        >
                                        <!-- @kit teams -->
                                        <span
                                            v-if="role"
                                            class="text-xs font-normal text-muted-foreground capitalize"
                                            >{{ role }}</span
                                        >
                                        <!-- @end -->
                                    </span>
                                </XButton>
                            </template>
                        </AccountMenu>
                    </div>
                </div>
            </div>
        </template>

        <!-- The title above leaves enough room, so a page without a trail starts right under it. -->
        <div :class="!trail.length && 'md:*:pt-0!'">
            <slot />
        </div>

        <template #footer="{ collapsed }">
            <div class="flex flex-col gap-2.5">
                <!-- @kit billing -->
                <!-- @kit teams -->
                <section
                    v-if="seats && !collapsed"
                    aria-labelledby="seats-title"
                    class="flex flex-col gap-2.5 rounded-lg bg-muted p-3.5"
                >
                    <div class="flex items-baseline justify-between">
                        <h2 id="seats-title" class="text-sm font-semibold">
                            {{ seats.perSeat ? 'Seats' : 'Members' }}
                        </h2>
                        <span
                            class="text-[0.8125rem] text-muted-foreground tabular-nums"
                            >{{ seats.taken }} of {{ seats.limit }}</span
                        >
                    </div>
                    <XProgress
                        size="sm"
                        color="var(--primary)"
                        class="bg-border"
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
                            class="shrink-0 font-medium text-primary-ink hover:underline"
                            >{{
                                seats.perSeat ? 'Manage plan' : 'See plans'
                            }}</XLink
                        >
                    </span>
                </section>
                <!-- @end -->
                <!-- @end -->
                <!-- The menu on phones has no header above it, so the account sits here. -->
                <div class="lg:hidden"><AccountMenu :collapsed="false" /></div>
                <div
                    :class="[
                        'grid gap-2 max-lg:hidden',
                        !collapsed && 'grid-cols-2',
                    ]"
                >
                    <XButton
                        severity="neutral"
                        size="sm"
                        class="h-11 px-2 text-foreground/80"
                        :aria-label="collapsed ? 'Settings' : undefined"
                        @click="settings.open()"
                    >
                        <Settings class="size-4.5" />
                        <template v-if="!collapsed">Settings</template>
                    </XButton>
                    <XButton
                        severity="neutral"
                        size="sm"
                        class="h-11 px-2 text-foreground/80"
                        :aria-label="collapsed ? 'Sign out' : undefined"
                        @click="router.post(logout().url)"
                    >
                        <LogOut class="size-4.5" />
                        <template v-if="!collapsed">Sign out</template>
                    </XButton>
                </div>
            </div>
        </template>
    </XSidebar>

    <AppDialogs v-model:searching="searching" />
</template>
