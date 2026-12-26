<script setup lang="ts">
import { Building, Download, HardDrive, Package } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import AddOnDialog from '@/components/billing/AddOnDialog.vue';
import BillingDetailsDialog from '@/components/billing/BillingDetailsDialog.vue';
import {
    cardName,
    day,
    longDay,
    money,
    storageSize,
    withQuery,
} from '@/components/billing/billing';
import CancelPlanDialog from '@/components/billing/CancelPlanDialog.vue';
import PaymentFailed from '@/components/billing/PaymentFailed.vue';
import PlanEnding from '@/components/billing/PlanEnding.vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
import { formatPrice } from '@/components/x/pricing';
import { XProgress } from '@/components/x/progress';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { XSimpleTable } from '@/components/x/simple-table';
import { card as cardPage, plans } from '@/routes/billing';
import { show as invoicePdf } from '@/routes/billing/invoices';
import type { BillingAddOn, BillingSettings } from '@/types';

/*
 * Settings › Billing: the plan, seats, next payment and storage, the card and the details on invoices,
 * add-ons bought once, and the invoices. A failed payment shows first.
 */
const props = defineProps<{ billing: BillingSettings; payer: string }>();

let told = 'you';
// @kit teams
told = 'the owner and admins';
// @end

const plan = computed(() => props.billing.plan);
const paying = computed(() => plan.value.period !== null);

const priceText = computed(() => {
    const { price, period, perSeat } = plan.value;

    if (price === null || period === null) {
        return 'Free, for good.';
    }

    const each = period === 'year' ? Math.round(price / 12) : price;
    const unit = perSeat ? 'per seat a month' : 'a month';

    return `${formatPrice(each, props.billing.currency)} ${unit}${period === 'year' ? ', paid once a year' : ''}`;
});

const storagePercent = computed(() => {
    const { used, limit } = props.billing.storage;

    return limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
});

const detailsLine = computed(() => {
    const details = props.billing.details;

    return [details.email, details.city].filter(Boolean).join(' · ');
});

/* Windows. */
const cancelling = ref(false);
const editing = ref(false);
const buying = ref(false);
const addOn = ref<BillingAddOn | null>(null);

function buy(item: BillingAddOn): void {
    addOn.value = item;
    buying.value = true;
}

/** Only need a break: the plans page, with monthly picked. */
function toMonthly(): void {
    router.visit(withQuery(plans().url, { period: 'month' }));
}

const columns = [
    {
        key: 'date',
        label: 'Date',
        class: 'w-1/5',
    },
    {
        key: 'description',
        label: 'For',
    },
    {
        key: 'amount',
        label: 'Amount',
        align: 'end' as const,
    },
    {
        key: 'invoice',
        label: 'Invoice',
        align: 'end' as const,
    },
];

const statuses = {
    paid: {
        label: 'Paid',
        tone: 'success',
    },
    open: {
        label: 'Open',
        tone: 'warning',
    },
    failed: {
        label: 'Failed',
        tone: 'danger',
    },
} as const;
</script>

<template>
    <XSettingsSection v-if="billing.failed">
        <PaymentFailed
            :failed="billing.failed"
            :free="billing.leaving.free"
            :provider="billing.provider"
            :told="told"
        />
    </XSettingsSection>

    <XSettingsSection>
        <PlanEnding
            v-if="billing.endsAt"
            :plan="plan.name"
            :ends-at="billing.endsAt"
        />

        <div class="overflow-hidden rounded-2xl border border-border">
            <div class="flex flex-wrap items-start gap-4 px-5.5 py-5">
                <div class="flex min-w-48 flex-1 flex-col gap-2">
                    <span class="flex items-center gap-2.5">
                        <span
                            class="text-[1.375rem] font-semibold tracking-tight"
                            >{{ plan.name }}</span
                        >
                        <XBadge v-if="plan.period" tone="primary">{{
                            plan.period === 'year' ? 'Yearly' : 'Monthly'
                        }}</XBadge>
                    </span>
                    <span class="text-sm text-muted-foreground">{{
                        priceText
                    }}</span>
                </div>
                <div class="flex gap-2">
                    <XButton
                        v-if="paying && !billing.endsAt"
                        severity="neutral"
                        scheme="ghost"
                        @click="cancelling = true"
                    >
                        Cancel plan
                    </XButton>
                    <XButton as-child>
                        <XLink :href="plans().url">{{
                            paying ? 'Change plan' : 'See plans'
                        }}</XLink>
                    </XButton>
                </div>
            </div>
            <dl
                class="grid border-t border-border sm:grid-cols-3 sm:divide-x max-sm:divide-y divide-border"
            >
                <div
                    v-if="billing.seats"
                    class="flex flex-col gap-2 px-5.5 py-3.5"
                >
                    <dt class="text-xs text-muted-foreground">Seats</dt>
                    <dd class="text-lg font-medium tabular-nums">
                        {{ billing.seats.taken }}
                        <span
                            class="text-[0.8125rem] font-normal text-muted-foreground"
                            >of {{ billing.seats.bought }}</span
                        >
                    </dd>
                    <dd>
                        <XProgress
                            variant="blocks"
                            :value="billing.seats.taken"
                            :max="billing.seats.bought"
                            :label="`${billing.seats.taken} of ${billing.seats.bought} seats taken`"
                        />
                    </dd>
                </div>
                <div class="flex flex-col gap-1 px-5.5 py-3.5">
                    <dt class="text-xs text-muted-foreground">
                        {{ billing.endsAt ? 'Ends' : 'Next payment' }}
                    </dt>
                    <template v-if="billing.next">
                        <dd class="text-lg font-medium tabular-nums">
                            {{ money(billing.next.amount, billing.currency) }}
                        </dd>
                        <dd class="text-xs text-muted-foreground">
                            on {{ longDay(billing.next.date) }}
                        </dd>
                    </template>
                    <dd
                        v-else-if="billing.endsAt"
                        class="text-lg font-medium tabular-nums"
                    >
                        {{ longDay(billing.endsAt) }}
                    </dd>
                    <dd v-else class="text-lg font-medium">None</dd>
                </div>
                <div class="flex flex-col gap-1 px-5.5 py-3.5">
                    <dt class="text-xs text-muted-foreground">Storage</dt>
                    <dd class="text-lg font-medium tabular-nums">
                        {{ storageSize(billing.storage.used) }}
                        <span
                            v-if="billing.storage.limit"
                            class="text-[0.8125rem] font-normal text-muted-foreground"
                            >of {{ storageSize(billing.storage.limit) }}</span
                        >
                    </dd>
                    <dd>
                        <XProgress
                            v-if="billing.storage.limit"
                            :value="storagePercent"
                            :label="`${storagePercent}% of the storage used`"
                            class="mt-1"
                        />
                    </dd>
                </div>
            </dl>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
            <div
                class="flex items-center gap-3.5 rounded-card border border-border p-4"
            >
                <span
                    class="grid h-8 w-11.5 shrink-0 place-items-center rounded-md bg-muted text-[0.625rem] font-bold tracking-wide text-muted-foreground uppercase"
                    aria-hidden="true"
                    >{{ billing.card?.brand.slice(0, 4) ?? 'Card' }}</span
                >
                <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span class="text-sm tabular-nums">{{
                        billing.card ? cardName(billing.card) : 'No card yet'
                    }}</span>
                    <span class="text-xs text-muted-foreground">{{
                        billing.card?.expires
                            ? `Expires ${billing.card.expires}`
                            : `Added on ${billing.provider}'s page`
                    }}</span>
                </span>
                <XButton as-child severity="neutral" scheme="ghost">
                    <XLink :href="cardPage().url">{{
                        billing.card ? 'Update' : 'Add'
                    }}</XLink>
                </XButton>
            </div>
            <div
                class="flex items-center gap-3.5 rounded-card border border-border p-4"
            >
                <span
                    class="grid size-9.5 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
                >
                    <Building class="size-4.5" aria-hidden="true" />
                </span>
                <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span class="truncate text-sm font-medium">{{
                        billing.details.name
                    }}</span>
                    <span class="truncate text-xs text-muted-foreground">{{
                        detailsLine
                    }}</span>
                </span>
                <XButton
                    severity="neutral"
                    scheme="ghost"
                    @click="editing = true"
                >
                    Edit
                </XButton>
            </div>
        </div>
    </XSettingsSection>

    <XSettingsSection
        v-if="billing.addOns.length"
        title="Add-ons"
        description="Pay once. They stay with you, whatever plan you are on."
    >
        <div class="grid gap-3 sm:grid-cols-2">
            <div
                v-for="item in billing.addOns"
                :key="item.key"
                class="flex flex-col gap-2.5 rounded-card border border-border p-4"
            >
                <span class="flex items-center gap-2.5">
                    <span
                        class="grid size-9.5 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
                    >
                        <component
                            :is="item.storageGb ? HardDrive : Package"
                            class="size-4.5"
                            aria-hidden="true"
                        />
                    </span>
                    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span class="text-sm font-medium">{{ item.name }}</span>
                        <span class="text-xs text-muted-foreground">{{
                            item.note
                        }}</span>
                    </span>
                    <span class="text-[0.9375rem] font-medium tabular-nums">{{
                        formatPrice(item.amount, billing.currency)
                    }}</span>
                </span>
                <XButton
                    block
                    severity="neutral"
                    scheme="outline"
                    @click="buy(item)"
                >
                    Buy once
                </XButton>
            </div>
        </div>
    </XSettingsSection>

    <XSettingsSection>
        <div class="flex items-center gap-3">
            <span class="text-[0.9375rem] font-semibold">Invoices</span>
            <span class="ms-auto text-xs text-muted-foreground"
                >Payments by {{ billing.provider }}</span
            >
        </div>
        <XSimpleTable
            label="Invoices"
            :columns="columns"
            :rows="billing.invoices"
            row-key="id"
            empty-text="No invoices yet. They show here after the first payment."
            class="rounded-xl border border-border"
        >
            <template #cell-date="{ row }">
                <span class="tabular-nums">{{ day(row.date) }}</span>
            </template>
            <template #cell-description="{ row }">
                <span class="flex flex-wrap items-center gap-2">
                    {{ row.description }}
                    <XBadge v-if="row.oneOff">One-off</XBadge>
                </span>
            </template>
            <template #cell-amount="{ row }">
                <span class="tabular-nums">{{
                    money(row.amount, row.currency)
                }}</span>
            </template>
            <template #cell-invoice="{ row }">
                <span class="inline-flex items-center gap-2">
                    <XBadge v-if="row.refunded">{{
                        row.refunded < row.amount
                            ? `${money(row.refunded, row.currency)} refunded`
                            : 'Refunded'
                    }}</XBadge>
                    <XBadge v-else :tone="statuses[row.status].tone">{{
                        statuses[row.status].label
                    }}</XBadge>
                    <XButton
                        as-child
                        icon
                        size="sm"
                        severity="neutral"
                        scheme="ghost"
                    >
                        <a
                            :href="invoicePdf({ invoice: row.id }).url"
                            target="_blank"
                            rel="noopener"
                            :aria-label="`Download the PDF for ${day(row.date)}`"
                        >
                            <Download class="size-4" aria-hidden="true" />
                        </a>
                    </XButton>
                </span>
            </template>
        </XSimpleTable>
    </XSettingsSection>

    <CancelPlanDialog
        v-if="paying"
        v-model:open="cancelling"
        :plan="plan.name"
        :period="plan.period"
        :renews-at="billing.next?.date ?? null"
        :leaving="billing.leaving"
        @monthly="toMonthly"
    />
    <BillingDetailsDialog v-model:open="editing" :details="billing.details" />
    <AddOnDialog
        v-model:open="buying"
        :add-on="addOn"
        :payer="payer"
        :plan="plan.name"
        :storage="billing.storage"
        :card="billing.card"
        :currency="billing.currency"
        :provider="billing.provider"
        :local="billing.local"
    />
</template>
