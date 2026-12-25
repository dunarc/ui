<script setup lang="ts">
import { Download } from '@dunarc/icons';
import { Head, usePage } from '@inertiajs/vue3';
// @kit billing
import { computed, ref } from 'vue';
// @end
import UserCell from '@/components/admin/UserCell.vue';
// @kit billing
import { day } from '@/components/billing/billing';
// @end
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
// @kit billing
import { XLineChart } from '@/components/x/chart';
// @end
import { XKpiTile } from '@/components/x/kpi-tile';
import { XLink } from '@/components/x/link';
// @kit billing
import { formatMoney } from '@/components/x/money';
// @end
import { timeAgo } from '@/components/x/notifications';
// @kit billing
import { XProgress } from '@/components/x/progress';
import { XSelectButton } from '@/components/x/select-button';
// @end
import { XSimpleTable } from '@/components/x/simple-table';
import { exportMethod as exportOverview } from '@/routes/admin';
// @kit billing
import { index as payments } from '@/routes/admin/payments';
// @end
import { index as users } from '@/routes/admin/users';
import type { AdminOverview } from '@/types/admin';
// @kit billing
import type { AdminRevenuePoint } from '@/types/admin';
// @end

/* The owner admin's first page: how the app is doing, from its own records. */
defineOptions({ layout: { title: 'Overview' } });

const props = defineProps<AdminOverview>();

const page = usePage();

const signUpColumns = [
    { key: 'name', label: 'User' },
    // @kit teams
    { key: 'teams', label: 'Team', class: 'max-sm:hidden' },
    // @end
    { key: 'ways', label: 'Signs in with', class: 'max-sm:hidden' },
    { key: 'joined', label: 'When', align: 'end' as const },
];

const arrows = { up: '+', down: '−', flat: '' };
// @kit billing

let payers = 'people';
let payer = 'person';
// @kit teams
payers = 'teams';
payer = 'team';
// @end

/* The revenue chart: 12 months, or 90 days week by week. */
const range = ref<'weeks' | 'months'>('months');
const picked = ref<number | null>(null);
const points = computed(() => props.revenue[range.value]);

const show = computed({
    get: () => range.value,
    set: (value) => {
        range.value = value;
        picked.value = null;
    },
});

/** "+6.2%" from the point before. */
function change(point: AdminRevenuePoint, index: number): string {
    const before = points.value[index - 1]?.value;

    if (!before || before === point.value) {
        return '';
    }

    const percent = ((point.value - before) / before) * 100;

    return `${percent >= 0 ? '+' : '−'}${Math.abs(percent).toFixed(1)}%`;
}

const amount = (value: number): string =>
    formatMoney(value, props.revenue.currency);
const short = (value: number): string =>
    formatMoney(value, props.revenue.currency, true);

const growth = computed(() => {
    const percent = props.revenue.growth?.percent;

    return percent === undefined
        ? '—'
        : `${percent > 0 ? '+' : percent < 0 ? '−' : ''}${Math.abs(percent)}%`;
});

const totals = computed(() => [
    { label: 'Yearly run rate', value: props.revenue.runRate },
    { label: `Average per paying ${payer}`, value: props.revenue.average },
    {
        label: props.revenue.growth
            ? `Growth since ${props.revenue.growth.since}`
            : 'Growth',
        value: growth.value,
    },
]);

const moves = computed(() => [
    {
        label: 'Moved up a plan',
        value: props.plans.moved.up,
        sign: '+',
        good: true,
    },
    {
        label: 'Moved down',
        value: props.plans.moved.down,
        sign: '−',
        good: false,
    },
    {
        label: 'Cancelled',
        value: props.plans.cancelled,
        sign: '−',
        good: false,
    },
]);

/** "Card expired · 2nd try on Dec 19". */
function trouble(payment: AdminOverview['failed']['rows'][number]): string {
    const nth = payment.tries + 1;
    const ending = nth === 2 ? 'nd' : nth === 3 ? 'rd' : 'th';

    return [
        payment.because,
        payment.next
            ? `${nth}${ending} try on ${day(payment.next)}`
            : `Failed on ${day(payment.date)}`,
    ]
        .filter(Boolean)
        .join(' · ');
}
// @end
</script>

<template>
    <Head title="Overview" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-4 md:px-2 md:py-4">
        <div class="mb-1 flex flex-wrap items-end gap-4">
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                <h1
                    class="text-[1.875rem] leading-tight font-semibold tracking-[-0.03em] md:text-[2rem]"
                >
                    How {{ page.props.name }} is doing
                </h1>
                <p class="text-sm text-muted-foreground">
                    Everyone with an account. {{ month }} so far, up to today.
                </p>
            </div>
            <XButton as-child severity="neutral" scheme="outline">
                <a :href="exportOverview().url" download>
                    <Download class="size-4" />
                    Export CSV
                </a>
            </XButton>
        </div>

        <div
            class="grid gap-3.5 sm:grid-cols-2 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none"
        >
            <XKpiTile
                v-for="figure in figures"
                :key="figure.label"
                :label="figure.label"
                :hint="figure.hint"
                :bars="figure.bars"
            >
                <template #value>
                    <span
                        class="flex flex-wrap items-baseline gap-2.5 font-mono text-[1.75rem] font-medium tracking-[-0.04em]"
                    >
                        {{ figure.value }}
                        <XBadge
                            v-if="figure.trend"
                            :tone="figure.trend.good ? 'success' : 'danger'"
                            class="tracking-normal"
                            >{{ arrows[figure.trend.direction]
                            }}{{ figure.trend.label }}</XBadge
                        >
                    </span>
                </template>
            </XKpiTile>
        </div>
        <!-- @kit billing -->

        <div class="grid gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <section
                aria-labelledby="revenue-title"
                class="flex min-w-0 flex-col rounded-card border border-card-border bg-card"
            >
                <div class="flex flex-wrap items-start gap-3 px-5.5 pt-4.5">
                    <div class="flex min-w-60 flex-1 flex-col gap-1.5">
                        <h2
                            id="revenue-title"
                            class="text-[0.9375rem] font-semibold"
                        >
                            Monthly recurring revenue
                        </h2>
                        <p class="text-[0.8125rem] text-muted-foreground">
                            Yearly plans count as a twelfth each month. Click a
                            {{ range === 'months' ? 'month' : 'week' }} for its
                            number.
                        </p>
                    </div>
                    <XSelectButton
                        v-model="show"
                        :options="[
                            { value: 'weeks', label: '90 days' },
                            { value: 'months', label: '12 months' },
                        ]"
                        size="sm"
                        aria-label="Range"
                    />
                </div>
                <XLineChart
                    v-model:selected="picked"
                    area
                    selectable
                    label="Monthly recurring revenue"
                    x="label"
                    title-key="full"
                    class="px-4 pt-6 pb-4"
                    :data="points"
                    :series="[{ key: 'value', label: 'Revenue' }]"
                    :format="amount"
                    :format-axis="short"
                    :note="change"
                />
                <dl
                    class="mt-auto grid divide-border border-t border-border max-sm:divide-y sm:grid-cols-3 sm:divide-x"
                >
                    <div
                        v-for="total in totals"
                        :key="total.label"
                        class="flex flex-col gap-1 px-5.5 py-3.5"
                    >
                        <dt class="text-[0.78125rem] text-muted-foreground">
                            {{ total.label }}
                        </dt>
                        <dd class="font-mono text-lg font-medium">
                            {{ total.value }}
                        </dd>
                    </div>
                </dl>
            </section>

            <section
                aria-labelledby="plans-title"
                class="flex min-w-0 flex-col gap-4.5 rounded-card border border-card-border bg-card px-5.5 py-4.5"
            >
                <div class="flex flex-col gap-1.5">
                    <h2
                        id="plans-title"
                        class="text-[0.9375rem] font-semibold first-letter:uppercase"
                    >
                        {{ payers }} by plan
                    </h2>
                    <p class="text-[0.8125rem] text-muted-foreground">
                        {{ plans.payers.toLocaleString() }}
                        {{ plans.payers === 1 ? payer : payers }},
                        {{ plans.paying.toLocaleString() }} of them paying
                    </p>
                </div>
                <ul class="flex flex-col gap-4">
                    <li
                        v-for="plan in plans.rows"
                        :key="plan.key"
                        class="flex flex-col gap-2"
                    >
                        <span
                            class="flex items-baseline gap-2 text-[0.84375rem]"
                        >
                            <span class="font-medium">{{ plan.name }}</span>
                            <span
                                class="text-[0.78125rem] text-muted-foreground"
                            >
                                <template v-if="plan.free">free</template>
                                <span v-else-if="plan.monthly" class="font-mono"
                                    >{{ plan.monthly }} a month</span
                                >
                            </span>
                            <span class="ml-auto font-mono">{{
                                plan.count.toLocaleString()
                            }}</span>
                        </span>
                        <XProgress
                            :value="plan.count"
                            :max="Math.max(1, plans.payers)"
                            :label="`${plan.count} on ${plan.name}`"
                            :color="
                                plan.free
                                    ? 'color-mix(in oklab, var(--primary) 30%, var(--card))'
                                    : undefined
                            "
                        />
                    </li>
                </ul>
                <div
                    class="mt-auto flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3.5 text-[0.84375rem]"
                >
                    <h3 class="text-[0.78125rem] text-muted-foreground">
                        This month
                    </h3>
                    <dl class="flex flex-col gap-2.5">
                        <div
                            v-for="move in moves"
                            :key="move.label"
                            class="flex justify-between"
                        >
                            <dt class="text-muted-foreground">
                                {{ move.label }}
                            </dt>
                            <dd
                                :class="[
                                    'font-mono',
                                    move.good &&
                                        move.value &&
                                        'text-success-ink',
                                ]"
                            >
                                {{ move.value ? move.sign : ''
                                }}{{ move.value.toLocaleString() }}
                            </dd>
                        </div>
                    </dl>
                </div>
            </section>
        </div>
        <!-- @end -->

        <div
            class="grid items-start gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
        >
            <XCard title="New sign-ups" flush class="lg:last:col-span-2">
                <template #actions>
                    <XLink
                        :href="users().url"
                        class="text-[0.8125rem] font-medium text-primary-ink hover:underline"
                        >All users</XLink
                    >
                </template>
                <XSimpleTable
                    label="New sign-ups"
                    :columns="signUpColumns"
                    :rows="signUps"
                    empty-text="Nobody has signed up yet."
                >
                    <template #cell-name="{ row }">
                        <XLink :href="row.url" class="block">
                            <UserCell :user="row" />
                        </XLink>
                    </template>
                    <template #cell-ways="{ row }">{{
                        row.ways.join(', ')
                    }}</template>
                    <template #cell-joined="{ row }">
                        <span
                            class="font-mono text-[0.78125rem] text-muted-foreground sm:whitespace-nowrap"
                            >{{ row.joined ? timeAgo(row.joined) : '—' }}</span
                        >
                    </template>
                </XSimpleTable>
            </XCard>
            <!-- @kit billing -->

            <section
                aria-labelledby="failed-title"
                class="overflow-hidden rounded-card border border-card-border bg-card"
            >
                <div class="flex items-center gap-2 px-5 py-4">
                    <h2
                        id="failed-title"
                        class="text-[0.9375rem] font-semibold"
                    >
                        Failed payments
                    </h2>
                    <XBadge v-if="failed.total" tone="danger">{{
                        failed.total
                    }}</XBadge>
                    <XLink
                        v-if="failed.total > failed.rows.length"
                        :href="payments({ query: { show: 'failed' } }).url"
                        class="ml-auto text-[0.8125rem] font-medium text-primary-ink hover:underline"
                        >All of them</XLink
                    >
                </div>
                <ul v-if="failed.rows.length">
                    <li
                        v-for="payment in failed.rows"
                        :key="payment.id"
                        class="border-t border-border"
                    >
                        <XLink
                            :href="payment.payer?.url ?? payments().url"
                            class="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/50"
                        >
                            <span class="flex min-w-0 flex-1 flex-col gap-0.75">
                                <span class="truncate text-sm font-medium">{{
                                    payment.payer?.name ?? 'Deleted'
                                }}</span>
                                <span
                                    class="text-[0.78125rem] text-muted-foreground"
                                    >{{ trouble(payment) }}</span
                                >
                            </span>
                            <span class="font-mono text-[0.84375rem]">{{
                                payment.amount
                            }}</span>
                        </XLink>
                    </li>
                </ul>
                <p
                    v-else
                    class="border-t border-border px-5 py-8 text-center text-sm text-muted-foreground"
                >
                    Every payment went through.
                </p>
            </section>
            <!-- @end -->
        </div>
    </div>
</template>
