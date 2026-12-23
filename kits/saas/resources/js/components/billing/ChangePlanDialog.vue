<script setup lang="ts">
import { ArrowRight, Check, CreditCard, RotateForward } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XAlert } from '@/components/x/alert';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XLink } from '@/components/x/link';
import { formatPrice, type XBillingPeriod } from '@/components/x/pricing';
import { card as cardPage } from '@/routes/billing';
import {
    preview as previewChange,
    update as changePlan,
} from '@/routes/billing/subscription';
import type { BillingCard } from '@/types';
import BillLines from './BillLines.vue';
import { cardName, daysUntil, longDay, money, withQuery } from './billing';
import type { PlanChange } from './plans';
import { useBillPreview } from './useBillPreview';

/*
 * Change plan, period or seats on a running plan. The provider works out what is due today, with the
 * credit for the time not used, and charges the card on file once it is confirmed.
 */
const props = defineProps<{
    change: PlanChange | null;
    payer: string;
    currency: string;
    card: BillingCard | null;
    renewsAt: string | null;
    /** No provider keys yet, or the demo's plan: nothing is charged. */
    local: boolean;
}>();

const open = defineModel<boolean>('open', { required: true });
const saving = ref(false);

const { bill, loading, problem } = useBillPreview(() => {
    if (!open.value || !props.change) {
        return null;
    }

    return withQuery(previewChange().url, {
        plan: props.change.to.id,
        period: props.change.period,
        seats: props.change.seats,
    });
});

const per = (period: XBillingPeriod) =>
    period === 'year' ? 'a year' : 'a month';

const description = computed(() => {
    const change = props.change;

    if (!change) {
        return '';
    }

    const who = change.to.perSeat
        ? `For all ${change.seats} seats in ${props.payer}.`
        : `For ${props.payer}.`;

    return `${who} It starts as soon as you confirm.`;
});

/** "30 days left in your year", while the period stays the same. */
const left = computed(() => {
    const change = props.change;

    if (!change || !props.renewsAt) {
        return '';
    }

    if (change.period !== change.from.period) {
        return change.period === 'year'
            ? 'A new year starts today'
            : 'A new month starts today';
    }

    const days = daysUntil(props.renewsAt);

    return `${days} ${days === 1 ? 'day' : 'days'} left in your ${change.period}`;
});

const confirmText = computed(() => {
    const change = props.change;

    if (!change) {
        return '';
    }

    const due = bill.value?.due ?? 0;
    const verb = {
        up: 'upgrade',
        down: 'switch',
        period: 'switch',
        seats: 'add the seats',
    }[change.kind];

    if (due > 0 && bill.value) {
        return `Pay ${money(due, bill.value.currency)} and ${verb}`;
    }

    return change.title;
});

function confirm(): void {
    const change = props.change;

    if (!change) {
        return;
    }

    router.put(
        changePlan().url,
        {
            plan: change.to.id,
            period: change.period,
            seats: change.seats,
        },
        {
            preserveScroll: true,
            onStart: () => (saving.value = true),
            onFinish: () => (saving.value = false),
            onSuccess: () => (open.value = false),
        },
    );
}
</script>

<template>
    <XDialog
        v-model:open="open"
        :title="change?.title ?? 'Change plan'"
        :description="description"
        :persistent="saving"
        size="md"
    >
        <div v-if="change" class="flex flex-col gap-5">
            <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div
                    class="flex flex-col gap-1 rounded-card border border-border p-3.5"
                >
                    <span class="text-xs text-muted-foreground">Now</span>
                    <span class="font-medium">{{ change.from.name }}</span>
                    <span class="text-sm text-muted-foreground"
                        ><span class="text-foreground tabular-nums">{{
                            formatPrice(change.from.total, currency)
                        }}</span>
                        {{ per(change.from.period) }}</span
                    >
                </div>
                <ArrowRight
                    class="size-4 text-muted-foreground"
                    aria-hidden="true"
                />
                <div
                    class="flex flex-col gap-1 rounded-card border border-primary bg-primary/[0.03] p-3.5"
                >
                    <span class="text-xs text-primary-ink">New</span>
                    <span class="font-medium">{{ change.to.name }}</span>
                    <span class="text-sm text-muted-foreground"
                        ><span class="text-foreground tabular-nums">{{
                            formatPrice(change.total, currency)
                        }}</span>
                        {{ per(change.period) }}</span
                    >
                </div>
            </div>

            <ul
                v-if="change.kind === 'up' && change.to.features?.length"
                class="grid gap-2 text-sm sm:grid-cols-2"
            >
                <li
                    v-for="feature in change.to.features.slice(0, 4)"
                    :key="typeof feature === 'string' ? feature : feature.text"
                    class="flex gap-2"
                >
                    <Check
                        class="mt-0.5 size-4 shrink-0 text-primary-ink"
                        aria-hidden="true"
                    />
                    {{ typeof feature === 'string' ? feature : feature.text }}
                </li>
            </ul>

            <section
                aria-labelledby="change-today"
                class="flex flex-col gap-3.5 rounded-card bg-muted/60 p-4"
            >
                <div class="flex items-baseline justify-between gap-3">
                    <h3 id="change-today" class="text-sm font-semibold">
                        What you pay today
                    </h3>
                    <span class="text-xs text-muted-foreground">{{
                        left
                    }}</span>
                </div>
                <XAlert v-if="problem" tone="danger">{{ problem }}</XAlert>
                <BillLines v-else :bill="bill" :loading="loading" />
                <p
                    v-if="bill?.then && bill.from"
                    class="flex items-center gap-2 text-xs text-muted-foreground"
                >
                    <RotateForward class="size-3.5" aria-hidden="true" />
                    Then {{ money(bill.then, bill.currency) }}
                    {{ per(change.period) }}, from {{ longDay(bill.from) }}
                </p>
                <p
                    v-if="bill && bill.due < 0"
                    class="text-xs text-muted-foreground"
                >
                    The {{ money(-bill.due, bill.currency) }} left over is kept
                    as credit for the next payments.
                </p>
            </section>

            <div
                v-if="card && !local"
                class="flex items-center gap-3 rounded-card border border-border p-3"
            >
                <CreditCard
                    class="size-5 text-muted-foreground"
                    aria-hidden="true"
                />
                <span class="flex min-w-0 flex-1 flex-col">
                    <span class="text-sm font-medium tabular-nums">{{
                        cardName(card)
                    }}</span>
                    <span class="text-xs text-muted-foreground"
                        >The card on file</span
                    >
                </span>
                <XButton as-child size="sm" severity="neutral" scheme="outline">
                    <XLink :href="cardPage().url">Use another card</XLink>
                </XButton>
            </div>
            <XAlert v-if="local" tone="info">
                Nothing is charged: this app has no payment keys yet, or the
                plan is the demo's. The change is made here only.
            </XAlert>
        </div>

        <template #footer>
            <span
                v-if="!bill?.lines.some((line) => line.kind === 'tax')"
                class="me-auto text-xs text-muted-foreground"
                >Prices before tax</span
            >
            <XButton
                severity="neutral"
                scheme="outline"
                :disabled="saving"
                @click="open = false"
            >
                Not now
            </XButton>
            <XButton
                :loading="saving"
                :disabled="!bill || loading || Boolean(problem)"
                @click="confirm"
            >
                {{ confirmText }}
            </XButton>
        </template>
    </XDialog>
</template>
