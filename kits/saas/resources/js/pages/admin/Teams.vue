<script setup lang="ts">
import { LogIn, Mail } from '@dunarc/icons';
import { Head, router } from '@inertiajs/vue3';
import { computed, ref, shallowRef, watch } from 'vue';
// @kit billing
import { useTemplateRef } from 'vue';
// @end
// @kit billing
import BillingPanel from '@/components/admin/BillingPanel.vue';
// @end
import HelpTile from '@/components/admin/HelpTile.vue';
import SignInAsDialog from '@/components/admin/SignInAsDialog.vue';
import { longDate } from '@/components/settings/sections/time';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
import { XLink } from '@/components/x/link';
// @kit billing
import { XProgress } from '@/components/x/progress';
import { XSelectButton } from '@/components/x/select-button';
import { XStatusBadge } from '@/components/x/status-badge';
// @end
import { useXTable, XTable } from '@/components/x/table';
import { index as teamsPage } from '@/routes/admin/teams';
import type { AdminTable, AdminTeamRow } from '@/types/admin';

/* Teams in the owner admin: every team, and a panel with one team's plan, payments and what an admin can do. */
defineOptions({ layout: { title: 'Teams' } });

type Tab = 'all' | 'paying' | 'trial' | 'due';

const props = defineProps<{
    teams: AdminTable<AdminTeamRow>;
    counts: { all: number } & Partial<Record<Tab, number>>;
    tab: Tab;
    /** The team whose panel is open, from ?team= in the address. */
    panel: AdminTeamRow | null;
    query: Record<string, string>;
}>();

/** The address without the open team, as the list and its tabs use it. */
const list = computed(() => {
    const { team: _team, ...rest } = props.query;

    return rest;
});
// @kit billing

const tabs = computed(() => [
    { value: 'all', label: 'All', count: props.counts.all },
    { value: 'paying', label: 'Paying', count: props.counts.paying },
    { value: 'trial', label: 'Trial', count: props.counts.trial },
    { value: 'due', label: 'Past due', count: props.counts.due },
]);

const show = computed({
    get: () => props.tab,
    set: (value) => {
        const { page: _page, show: _show, ...rest } = list.value;

        router.get(
            teamsPage().url,
            value === 'all' ? rest : { ...rest, show: value },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['teams', 'tab', 'query'],
            },
        );
    },
});

const statuses = {
    active: 'success',
    trial: 'info',
    due: 'danger',
    ending: 'warning',
    extra: 'info',
    free: 'neutral',
} as const;
// @end

const table = useXTable<AdminTeamRow>({
    id: 'admin-teams',
    columns: [
        { key: 'name', label: 'Team', sortable: true, hideable: false },
        {
            key: 'owner',
            label: 'Owner',
            format: (_, team) => team.owner?.name ?? '—',
        },
        // @kit !billing
        { key: 'members', label: 'Members', width: '8rem' },
        // @end
        // @kit billing
        { key: 'plan', label: 'Plan', width: '11rem' },
        { key: 'seats', label: 'Seats', width: '10rem' },
        { key: 'monthly', label: 'A month', width: '8rem', align: 'end' },
        { key: 'status', label: 'Status', width: '9rem' },
        // @end
    ],
    search: { placeholder: 'Team or owner' },
    clickable: true,
    query: list.value,
    onQuery: (query, visit) =>
        router.get(
            teamsPage().url,
            props.tab === 'all' ? query : { ...query, show: props.tab },
            { ...visit, only: ['teams', 'query'] },
        ),
});

/* The panel. Its team is in the address, so a link opens it, and what it showed stays while it slides away. */
const open = ref(props.panel !== null);
const shown = shallowRef(props.panel);

watch(
    () => props.panel,
    (team) => {
        open.value = team !== null;

        if (team) {
            shown.value = team;
        }
    },
);

function openTeam(team: AdminTeamRow): void {
    router.get(
        teamsPage().url,
        { ...list.value, team: team.id },
        {
            preserveState: true,
            preserveScroll: true,
            only: ['panel', 'query'],
        },
    );
}

watch(open, (isOpen) => {
    if (!isOpen && props.panel) {
        router.get(teamsPage().url, list.value, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['panel', 'query'],
        });
    }
});

const owner = computed(() => shown.value?.owner ?? null);
const first = computed(() => owner.value?.name.split(' ')[0] ?? '');
const signingIn = ref(false);
// @kit billing
const billing = useTemplateRef('billing');
// @end
</script>

<template>
    <Head title="Teams" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-5 md:px-2 md:py-4">
        <div class="flex flex-col gap-1.5">
            <h1
                class="text-[1.875rem] leading-tight font-semibold tracking-[-0.03em] md:text-[2rem]"
            >
                Teams
            </h1>
            <p class="text-sm text-muted-foreground">
                {{ counts.all.toLocaleString() }}
                {{ counts.all === 1 ? 'team' : 'teams' }}.
                <!-- @kit billing -->
                {{ (counts.paying ?? 0).toLocaleString() }}
                {{ counts.paying === 1 ? 'pays' : 'pay'
                }}<template v-if="counts.trial"
                    >, {{ counts.trial.toLocaleString() }}
                    {{ counts.trial === 1 ? 'is' : 'are' }} on a trial</template
                >.
                <!-- @end -->
            </p>
        </div>
        <!-- @kit billing -->

        <XSelectButton
            v-model="show"
            :options="tabs"
            size="sm"
            aria-label="Show"
        />
        <!-- @end -->

        <XTable
            :table
            :rows="teams.data"
            :meta="teams.meta"
            item-label="teams"
            empty-title="No teams here"
            empty-description="No team matches this search."
            @row-click="openTeam"
        >
            <template #cell-name="{ row }">
                <span class="flex min-w-0 items-center gap-2.75">
                    <XAvatar
                        :name="row.name"
                        :src="row.logo"
                        shape="square"
                        size="sm"
                        colorful
                        decorative
                    />
                    <span class="flex min-w-0 flex-col gap-px">
                        <span class="truncate font-medium">{{ row.name }}</span>
                        <span
                            v-if="row.since"
                            class="font-mono text-[0.71875rem] text-muted-foreground"
                            >since {{ longDate(row.since) }}</span
                        >
                    </span>
                </span>
            </template>
            <!-- @kit billing -->
            <template #cell-plan="{ row }">
                {{ row.plan
                }}<span v-if="row.period" class="text-muted-foreground">
                    · {{ row.period }}</span
                >
            </template>
            <template #cell-seats="{ row }">
                <span class="flex items-center gap-2">
                    <XProgress
                        v-if="row.seats.of"
                        :value="row.seats.taken"
                        :max="row.seats.of"
                        size="sm"
                        class="w-14"
                        :label="`${row.seats.taken} of ${row.seats.of} seats`"
                    />
                    <span
                        class="font-mono text-[0.78125rem] text-muted-foreground"
                        >{{ row.seats.taken
                        }}<template v-if="row.seats.of">
                            / {{ row.seats.of }}</template
                        ></span
                    >
                </span>
            </template>
            <template #cell-monthly="{ row }">
                <span class="font-mono">{{ row.monthly ?? '—' }}</span>
            </template>
            <template #cell-status="{ row }">
                <XStatusBadge
                    :status="{
                        label: row.status.label,
                        colour: statuses[row.status.key],
                    }"
                    size="sm"
                />
            </template>
            <!-- @end -->
        </XTable>
    </div>

    <XDrawer
        v-if="shown"
        v-model:open="open"
        :title="shown.name"
        :description="
            shown.since
                ? `Team ${shown.id}, since ${longDate(shown.since)}`
                : `Team ${shown.id}`
        "
        class="max-w-120"
    >
        <template #icon>
            <XAvatar
                :name="shown.name"
                :src="shown.logo"
                shape="square"
                colorful
                decorative
            />
        </template>
        <div
            v-if="owner"
            class="mb-5 flex items-center gap-3 rounded-xl border border-border py-2.5 pr-2.5 pl-3.5"
        >
            <XAvatar
                :name="owner.name"
                :src="owner.avatar"
                size="sm"
                colorful
                decorative
            />
            <div class="flex min-w-0 flex-1 flex-col gap-px">
                <span class="flex min-w-0 items-center gap-2">
                    <span class="truncate text-sm font-medium">{{
                        owner.name
                    }}</span>
                    <XBadge>Owner</XBadge>
                </span>
                <span
                    class="truncate text-[0.78125rem] text-muted-foreground"
                    >{{ owner.email }}</span
                >
            </div>
            <XButton
                as-child
                icon
                size="sm"
                severity="neutral"
                scheme="outline"
            >
                <a
                    :href="`mailto:${owner.email}`"
                    :title="`Email ${first}`"
                    :aria-label="`Email ${first}`"
                >
                    <Mail class="size-4" />
                </a>
            </XButton>
        </div>
        <!-- @kit !billing -->
        <div class="flex flex-col gap-5 not-last:hidden">
            <dl class="text-sm">
                <div class="flex flex-col gap-1">
                    <dt class="text-xs text-muted-foreground">Members</dt>
                    <dd class="font-mono">{{ shown.members }}</dd>
                </div>
            </dl>
            <HelpTile
                v-if="owner"
                :icon="LogIn"
                :title="`Sign in as ${first}`"
                text="See what they see"
                @click="signingIn = true"
            />
        </div>
        <!-- @end -->
        <!-- @kit billing -->
        <BillingPanel
            v-if="shown.billing"
            ref="billing"
            :key="shown.id"
            :billing="shown.billing"
            :name="shown.name"
        >
            <template v-if="owner" #help>
                <HelpTile
                    :icon="LogIn"
                    :title="`Sign in as ${first}`"
                    text="See what they see"
                    @click="signingIn = true"
                />
            </template>
        </BillingPanel>
        <!-- @end -->
        <template v-if="owner" #footer>
            <!-- @kit billing -->
            <XButton
                v-if="shown.billing?.can.includes('cancel')"
                severity="danger"
                scheme="outline"
                @click="billing?.cancel()"
            >
                Cancel plan…
            </XButton>
            <!-- @end -->
            <XButton as-child severity="neutral" scheme="outline">
                <XLink :href="owner.url">View details</XLink>
            </XButton>
        </template>
    </XDrawer>

    <SignInAsDialog v-model:open="signingIn" :user="owner" />
</template>
