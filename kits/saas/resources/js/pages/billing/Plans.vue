<script setup lang="ts">
import { Lock, Users } from '@dunarc/icons';
import { Head, router, setLayoutProps } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { longDay, withQuery } from '@/components/billing/billing';
import CancelPlanDialog from '@/components/billing/CancelPlanDialog.vue';
import ChangePlanDialog from '@/components/billing/ChangePlanDialog.vue';
import PlanEnding from '@/components/billing/PlanEnding.vue';
import { planTotal, type PlanChange } from '@/components/billing/plans';
import { XNumberField } from '@/components/x/number-field';
import {
    XPlanCards,
    XPlanCompare,
    XPlanPeriod,
    type XBillingPeriod,
    type XPlan,
    type XPlanCurrent,
} from '@/components/x/pricing';
import { checkout } from '@/routes/billing';
import { show as settingsPage } from '@/routes/settings';
import type { PlansPageProps } from '@/types/billing';

/*
 * The plans, how often to pay and the seats. On the free plan a plan goes to Checkout. On a paid plan a change
 * opens a window with what it costs today, and the free plan opens the cancel window.
 */
const props = defineProps<PlansPageProps>();

// Set here rather than in defineOptions: the team in the link comes from the page, which isn't there before.
setLayoutProps({
    title: 'Plans',
    trail: [
        {
            title: 'Billing',
            href: settingsPage({ section: 'billing' }).url,
        },
    ],
});

// ?period=month opens on monthly, as from "Only need a break?" in Settings.
const asked = new URLSearchParams(window.location.search).get('period');
const period = ref<XBillingPeriod>(
    asked === 'month' || asked === 'year'
        ? asked
        : (props.current.period ?? 'year'),
);
const paying = computed(() => props.current.period !== null);
const perSeat = computed(() => props.plans.some((plan) => plan.perSeat));
const currentPlan = computed(() =>
    props.plans.find((plan) => plan.id === props.current.plan),
);

/* Seats: at least one for each member and open invite. */
const needed = Math.max(props.seats.taken, props.seats.members);
const seats = ref(
    props.seats.auto ? props.seats.members : (props.seats.bought ?? needed),
);
const seatsChanged = computed(
    () => paying.value && seats.value !== props.seats.bought,
);

const seatText = computed(() => {
    const members = props.seats.members;

    if (props.seats.auto) {
        return `Seats follow your members: each join or leave changes the bill. You have ${members} members today.`;
    }

    return `Each member takes a seat. You have ${members} ${members === 1 ? 'member' : 'members'} today.`;
});

const seatNote = computed(() => {
    const open = seats.value - props.seats.taken;

    if (open <= 0) {
        return `You need at least ${props.seats.taken}, one for each member and open invite`;
    }

    return `${open} open for new members`;
});

/* The cards: the free plan stays the plan while nothing is paid, and a trial picks like anyone new. */
const current = computed<XPlanCurrent | null>(() => {
    if (paying.value) {
        return {
            plan: props.current.plan,
            period: props.current.period ?? period.value,
        };
    }

    if (props.current.plan !== props.free) {
        return null;
    }

    return {
        plan: props.free,
        period: period.value,
    };
});

function unavailable(
    plan: PlansPageProps['plans'][number],
): string | undefined {
    if (plan.id === props.free && props.endsAt) {
        return `Already moving on ${longDay(props.endsAt)}`;
    }

    return plan.unavailable ?? undefined;
}

const cards = computed<XPlan[]>(() =>
    props.plans.map((plan) => {
        const same =
            plan.id === props.current.plan &&
            period.value === props.current.period;

        return {
            ...plan,
            unavailable: unavailable(plan),
            action:
                same && plan.perSeat && seatsChanged.value
                    ? `Change to ${seats.value} seats`
                    : undefined,
        };
    }),
);

const heading = computed(() => {
    const name = currentPlan.value?.name ?? '';

    if (paying.value) {
        const often = props.current.period === 'year' ? 'yearly' : 'monthly';

        return `You are on ${name}, paid ${often}. Change plans whenever you like; we work out the difference to the day.`;
    }

    return props.current.plan === props.free
        ? `You are on ${name}. Pick a plan for more room. You can change or cancel whenever you like.`
        : `You are trying ${name}. Pick a plan to keep it.`;
});

/* Choosing a plan. */
const change = ref<PlanChange | null>(null);
const changing = ref(false);
const cancelling = ref(false);
const busy = ref<string | null>(null);

function title(
    kind: PlanChange['kind'],
    plan: XPlan,
    to: XBillingPeriod,
): string {
    const titles: Record<PlanChange['kind'], string> = {
        up: `Upgrade to ${plan.name}`,
        down: `Move to ${plan.name}`,
        period: to === 'month' ? 'Switch to monthly' : 'Switch to yearly',
        seats: `Change to ${seats.value} seats`,
    };

    return titles[kind];
}

function choose(plan: XPlan, to: XBillingPeriod): void {
    if (!paying.value) {
        busy.value = plan.id;
        router.get(
            withQuery(checkout().url, {
                plan: plan.id,
                period: to,
                seats: seats.value,
            }),
            {},
            { onFinish: () => (busy.value = null) },
        );

        return;
    }

    if (plan.id === props.free) {
        cancelling.value = true;

        return;
    }

    const from = currentPlan.value;
    const fromPeriod = props.current.period ?? to;
    const order = props.plans.findIndex((each) => each.id === plan.id);
    const now = props.plans.findIndex((each) => each.id === props.current.plan);
    let kind: PlanChange['kind'] = order > now ? 'up' : 'down';

    if (order === now) {
        kind = to === fromPeriod ? 'seats' : 'period';
    }

    change.value = {
        to: plan,
        period: to,
        seats: seats.value,
        total: planTotal(plan, to, seats.value),
        title: title(kind, plan, to),
        kind,
        from: {
            name: from?.name ?? '',
            period: fromPeriod,
            total: from
                ? planTotal(from, fromPeriod, props.seats.bought ?? 1)
                : 0,
        },
    };
    changing.value = true;
}

/* Only need a break: the current plan, monthly. */
function toMonthly(): void {
    const plan = currentPlan.value;

    if (plan) {
        period.value = 'month';
        choose(plan, 'month');
    }
}

const cancelText = computed(() => {
    if (!paying.value) {
        return `There is nothing to cancel on ${props.plans.find((plan) => plan.id === props.free)?.name ?? 'the free plan'}.`;
    }

    const until = props.renewsAt
        ? ` until ${longDay(props.renewsAt)}`
        : ' to the end of the period paid for';

    return `You keep ${currentPlan.value?.name}${until}. Then you move to ${props.leaving.free} and nothing is deleted.`;
});

const taxText = computed(() =>
    props.tax
        ? 'No. We add VAT or sales tax at checkout, based on your billing address.'
        : `Prices are before tax. Any tax that applies is added on ${props.provider}'s page.`,
);

const moveUpText = computed(() =>
    period.value === 'year'
        ? 'You pay only for the days left in your year, less what is unused on your current plan.'
        : 'You pay only for the days left in your month, less what is unused on your current plan.',
);
</script>

<template>
    <Head title="Plans" />

    <div
        class="relative mx-auto flex w-full max-w-300 flex-col gap-7 md:px-2 md:py-4"
    >
        <div
            class="flex flex-col gap-5 md:flex-row md:flex-wrap md:items-end md:justify-between"
        >
            <div class="flex max-w-xl min-w-0 flex-col gap-2">
                <h1 class="text-[1.875rem] font-semibold tracking-tight">
                    Plans for {{ payer }}
                </h1>
                <p
                    class="text-[0.9375rem] leading-relaxed text-muted-foreground"
                >
                    {{ heading }}
                </p>
            </div>
            <XPlanPeriod v-model="period" :plans="plans" />
        </div>

        <PlanEnding
            v-if="endsAt && currentPlan"
            :plan="currentPlan.name"
            :ends-at="endsAt"
        />

        <section
            v-if="perSeat"
            aria-labelledby="seats-title"
            class="flex flex-wrap items-center gap-4 rounded-card border border-border bg-card p-4"
        >
            <span
                class="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-ink"
            >
                <Users class="size-5" aria-hidden="true" />
            </span>
            <span class="flex min-w-60 flex-1 flex-col gap-0.5">
                <h2 id="seats-title" class="text-sm font-medium">Seats</h2>
                <span class="text-[0.8125rem] text-muted-foreground">{{
                    seatText
                }}</span>
            </span>
            <template v-if="!props.seats.auto">
                <div class="w-36">
                    <XNumberField
                        v-model="seats"
                        aria-label="Seats"
                        :min="props.seats.taken"
                        :max="999"
                    />
                </div>
                <span class="w-40 text-xs text-muted-foreground">{{
                    seatNote
                }}</span>
            </template>
        </section>

        <XPlanCards
            :plans="cards"
            :period="period"
            :current="current"
            :seats="perSeat ? seats : undefined"
            :currency="currency"
            :busy="busy"
            @choose="choose"
        />

        <section aria-labelledby="compare-title" class="flex flex-col gap-3.5">
            <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2
                    id="compare-title"
                    class="text-lg font-semibold tracking-tight"
                >
                    Compare every feature
                </h2>
                <span class="text-[0.8125rem] text-muted-foreground"
                    >Prices are before tax</span
                >
            </div>
            <XPlanCompare
                :plans="plans"
                :groups="compare"
                :highlight="current?.plan"
                class="rounded-card border border-border bg-card"
            />
        </section>

        <div class="grid gap-4 md:grid-cols-3">
            <div
                class="flex flex-col gap-1.5 rounded-card border border-border p-5"
            >
                <h3 class="text-sm font-medium">What if I move up mid-way?</h3>
                <p class="text-sm leading-relaxed text-muted-foreground">
                    {{ moveUpText }}
                </p>
            </div>
            <div
                class="flex flex-col gap-1.5 rounded-card border border-border p-5"
            >
                <h3 class="text-sm font-medium">What happens if I cancel?</h3>
                <p class="text-sm leading-relaxed text-muted-foreground">
                    {{ cancelText }}
                </p>
            </div>
            <div
                class="flex flex-col gap-1.5 rounded-card border border-border p-5"
            >
                <h3 class="text-sm font-medium">Do prices include tax?</h3>
                <p class="text-sm leading-relaxed text-muted-foreground">
                    {{ taxText }}
                </p>
            </div>
        </div>

        <p
            class="flex items-center justify-center gap-2 text-xs text-muted-foreground"
        >
            <Lock class="size-3.5" aria-hidden="true" />
            Payments run through {{ provider }}. Your card number never touches
            our servers.
        </p>
    </div>

    <ChangePlanDialog
        v-model:open="changing"
        :change="change"
        :payer="payer"
        :currency="currency"
        :card="card"
        :renews-at="renewsAt"
        :local="local"
    />
    <CancelPlanDialog
        v-if="paying"
        v-model:open="cancelling"
        :plan="currentPlan?.name ?? ''"
        :period="current?.period ?? null"
        :renews-at="renewsAt"
        :leaving="leaving"
        @monthly="toMonthly"
    />
</template>
