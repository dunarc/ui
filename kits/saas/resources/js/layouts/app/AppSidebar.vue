<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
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
import { useAppMenu } from '@/composables/useAppMenu';
// @kit billing
// @kit teams
import { useSeats } from '@/composables/useSeats';
// @end
// @end
import { overview } from '@/routes';
// @kit billing
// @kit teams
import { plans } from '@/routes/billing';
// @end
// @end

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
const { groups, tabs, onTab } = useAppMenu();
// @kit billing
// @kit teams
const { seats, left: seatsLeft } = useSeats();
// @end
// @end

// From the cookie, read on the server for each page, so the server and the browser draw the same width.
const sidebarOpen = ref(page.props.sidebarOpen);
const searching = ref(false);

/** The first step of the breadcrumb, and the classes of the breadcrumb itself. */
const home = computed(() => {
    let name = page.props.name;
    // @kit teams
    // With teams, the team that is open. Phones show its switcher in the header instead.
    name = page.props.team?.current.name ?? name;
    // @end

    return name;
});
let crumbs = 'min-w-0';
// @kit teams
crumbs = 'min-w-0 max-lg:hidden';
// @end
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
                <AppNotifications />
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

    <AppDialogs v-model:searching="searching" />
</template>
