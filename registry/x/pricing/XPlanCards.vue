<script setup lang="ts">
import { computed, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XLink } from '@/components/x/link';
import { defaultPlanLabels, fill, formatPrice, monthlyPrice, planCardDefaults, planCardLabels } from './price';
import type { XBillingPeriod, XPlan, XPlanCurrent, XPlanFeature, XPlanLabels } from './types';

const props = withDefaults(
    defineProps<{
        plans: XPlan[];
        /** Which prices to show. Pair it with XPlanPeriod. */
        period?: XBillingPeriod;
        /** The plan the customer is on. It is outlined, and the buttons say Upgrade, Move or Switch. */
        current?: XPlanCurrent | null;
        /** Seats to work out totals for, on plans priced per seat. */
        seats?: number;
        /** Three letters, such as NGN. Defaults to the currency in `config.ts`. */
        currency?: string;
        /** The id of the plan being changed to: its button shows a spinner. */
        busy?: string | null;
        /** Changes some or all of the words. */
        labels?: Partial<XPlanLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    { period: 'year', current: null, seats: undefined, currency: undefined, busy: null, labels: () => ({}), ...planCardDefaults },
);

const emit = defineEmits<{ choose: [plan: XPlan, period: XBillingPeriod] }>();

const id = useId();
const words = computed<XPlanLabels>(() => ({ ...defaultPlanLabels, ...planCardLabels, ...props.labels }));
const money = (minor: number) => formatPrice(minor, props.currency ?? xConfig.region.currency);
const currentIndex = computed(() => (props.current ? props.plans.findIndex((plan) => plan.id === props.current!.plan) : -1));
const hasFeatured = computed(() => props.plans.some((plan) => plan.featured));

const cards = computed(() =>
    props.plans.map((plan, index) => {
        const isCurrent = index === currentIndex.value;
        const yours = isCurrent && props.current!.period === props.period;
        // The current plan with its own action, such as "Change to 10 seats", can be chosen again.
        const settled = yours && !plan.action;
        const each = monthlyPrice(plan, props.period);
        const charge = plan.price?.[props.period];
        const free = charge === 0;
        // One seat costs what the price says, so it is not spelled out.
        const seats = plan.perSeat && props.seats && props.seats > 1 ? props.seats : undefined;

        let unit = '';
        let total = plan.summary ?? '';
        let was = '';

        if (!plan.priceText && each !== undefined) {
            unit = free ? words.value.free : `${plan.perSeat ? words.value.perSeatMonth : words.value.perMonth}${props.period === 'year' ? `, ${words.value.paidYearly}` : ''}`;
        }

        if (plan.summary === undefined && charge !== undefined && !free) {
            const times = seats ?? 1;

            if (props.period === 'year') {
                total = fill(seats ? words.value.seatsYearTotal : words.value.yearTotal, { total: money(charge * times), seats: times });

                const monthly = plan.price?.month;

                was = monthly !== undefined && monthly * 12 > charge ? money(monthly * 12 * times) : '';
            } else if (seats) {
                total = fill(words.value.seatsMonthTotal, { total: money(charge * seats), seats });
            }
        }

        let action = plan.action;

        if (!action) {
            if (currentIndex.value === -1) {
                action = fill(words.value.choose, { plan: plan.name });
            } else if (isCurrent) {
                action = yours ? words.value.yours : props.period === 'year' ? words.value.toYearly : words.value.toMonthly;
            } else {
                action = fill(index > currentIndex.value ? words.value.upgrade : words.value.downgrade, { plan: plan.name });
            }
        }

        // The featured plan stands out, or else the next plan up from the current one.
        const emphasis = (yours && !settled) || (!yours && (plan.featured || (!hasFeatured.value && currentIndex.value !== -1 && index === currentIndex.value + 1)));

        return {
            plan,
            nameId: `${id}-${index}`,
            isCurrent,
            yours,
            settled,
            price: plan.priceText ?? (each === undefined ? '—' : money(each)),
            unit,
            total,
            was,
            action,
            emphasis,
            off: settled || Boolean(plan.unavailable) || (!plan.priceText && charge === undefined),
            reason: plan.unavailable ?? '',
        };
    }),
);

/** Stacked, then all in one row once they fit, so no card is left alone on a row. Four go two by two first. */
const columns = computed(() => {
    const count = props.plans.length;

    return count <= 1 ? '' : count === 2 ? '@lg:grid-cols-2' : count === 3 ? '@2xl:grid-cols-3' : '@xl:grid-cols-2 @5xl:grid-cols-4';
});

const featureText = (feature: XPlanFeature) => (typeof feature === 'string' ? feature : feature.text);
const included = (feature: XPlanFeature) => typeof feature === 'string' || feature.included !== false;
</script>

<template>
    <div :class="cn('x-plan-cards @container w-full min-w-0', props.class)">
        <div :class="cn('grid gap-4', columns)">
            <section
                v-for="card in cards"
                :key="card.plan.id"
                :aria-labelledby="card.nameId"
                :data-current="card.isCurrent || undefined"
                :class="
                    cn(
                        'x-plan-card row-span-4 grid grid-rows-subgrid gap-y-5 rounded-2xl border border-border bg-card p-6',
                        card.isCurrent && 'border-primary bg-primary/[0.03] shadow-[inset_0_0_0_1px_var(--primary)]',
                    )
                "
            >
                <div class="flex flex-col gap-1.5">
                    <h3 :id="card.nameId" class="flex min-h-6 flex-wrap items-center gap-x-2.5 gap-y-1 text-lg font-semibold tracking-tight">
                        {{ card.plan.name }}
                        <XBadge v-if="card.yours" tone="primary" variant="solid">{{ words.current }}</XBadge>
                        <XBadge v-else-if="card.plan.badge" tone="primary">{{ card.plan.badge }}</XBadge>
                    </h3>
                    <p v-if="card.plan.description" class="text-sm leading-normal text-muted-foreground">{{ card.plan.description }}</p>
                </div>
                <div class="flex flex-col gap-1.5">
                    <p class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span class="text-4xl leading-none font-medium tracking-tight tabular-nums">{{ card.price }}</span>{{ card.unit ? ' ' : ''
                        }}<span v-if="card.unit" class="text-sm text-muted-foreground">{{ card.unit }}</span>
                    </p>
                    <p v-if="card.total || card.was" class="text-sm text-muted-foreground">
                        {{ card.total }}<template v-if="card.was">{{ ' ' }}<s class="tabular-nums"><span class="sr-only">instead of </span>{{ card.was }}</s></template>
                    </p>
                </div>
                <div class="flex flex-col gap-2 self-start">
                    <XButton
                        v-if="card.plan.href && !card.off"
                        as-child
                        block
                        :severity="card.emphasis ? 'primary' : 'neutral'"
                        :scheme="card.emphasis ? 'solid' : 'outline'"
                    >
                        <XLink :href="card.plan.href">{{ card.action }}</XLink>
                    </XButton>
                    <XButton
                        v-else
                        block
                        :severity="card.settled ? 'secondary' : card.emphasis ? 'primary' : 'neutral'"
                        :scheme="card.settled || card.emphasis ? 'solid' : 'outline'"
                        :disabled="card.off"
                        :loading="busy === card.plan.id"
                        @click="emit('choose', card.plan, period)"
                    >
                        {{ card.action }}
                    </XButton>
                    <p v-if="card.reason" class="text-center text-xs text-muted-foreground">{{ card.reason }}</p>
                </div>
                <div v-if="card.plan.features?.length" class="flex flex-col gap-3 border-t border-border pt-5">
                    <p v-if="card.plan.featuresTitle" class="text-xs font-medium text-muted-foreground">{{ card.plan.featuresTitle }}</p>
                    <ul class="flex flex-col gap-2.5 text-sm leading-snug">
                        <li v-for="feature in card.plan.features" :key="featureText(feature)" :class="cn('flex gap-2.5', !included(feature) && 'text-muted-foreground')">
                            <XIcon :name="included(feature) ? 'check' : 'minus'" :stroke-extra="0.25" :class="cn('mt-px size-4 shrink-0', included(feature) ? 'text-primary-ink' : 'text-muted-foreground')" />
                            <span><span v-if="!included(feature)" class="sr-only">Not included: </span>{{ featureText(feature) }}</span>
                        </li>
                    </ul>
                </div>
                <div v-else />
            </section>
        </div>
    </div>
</template>
