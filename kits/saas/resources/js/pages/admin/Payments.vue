<script setup lang="ts">
import { Calendar, Download, ExternalLink, Undo } from '@dunarc/icons';
import { Head, router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import PaymentStatus from '@/components/admin/PaymentStatus.vue';
import RefundDialog from '@/components/admin/RefundDialog.vue';
import { day } from '@/components/billing/billing';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import {
    XDatePicker,
    type XDateRange,
    type XDateValue,
} from '@/components/x/date-picker';
import { XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XLink } from '@/components/x/link';
import { timeAgo } from '@/components/x/notifications';
import { XSelectButton } from '@/components/x/select-button';
import { useXTable, XTable, XTableRowMenu } from '@/components/x/table';
import {
    exportMethod as exportPayments,
    index as paymentsPage,
} from '@/routes/admin/payments';
import type { AdminPayment, AdminTable } from '@/types/admin';

/* Payments in the owner admin: every charge, refund and failed try, as the payment provider's webhook told it. */
defineOptions({ layout: { title: 'Payments' } });

type Tab = 'all' | 'failed' | 'refunds' | 'one-off';

const props = defineProps<{
    payments: AdminTable<AdminPayment>;
    figures: { label: string; value: string; hint: string; danger: boolean }[];
    /** How many failed payments still wait. */
    failed: number;
    webhooks: { lastAt: string | null; failed: number };
    tab: Tab;
    /** The days shown, or null for every day. */
    days: XDateRange | null;
    /** Such as "Stripe". */
    provider: string;
    query: Record<string, string>;
}>();

let who = 'Person';
// @kit teams
who = 'Team';
// @end

const tabs = computed(() => [
    { value: 'all', label: 'All payments' },
    { value: 'failed', label: 'Failed', count: props.failed || undefined },
    { value: 'refunds', label: 'Refunds' },
    { value: 'one-off', label: 'One-off' },
]);

/** Opens the list with something changed in the address, on its first page. */
function change(query: Record<string, string>): void {
    const { page: _page, ...rest } = { ...props.query, ...query };

    router.get(paymentsPage().url, rest, {
        preserveState: true,
        preserveScroll: true,
        only: ['payments', 'tab', 'days', 'query'],
    });
}

const show = computed({
    get: () => props.tab,
    set: (value) => change({ show: value }),
});

const range = computed<XDateValue>({
    get: () => props.days,
    set: (value) => {
        if (value && typeof value === 'object') {
            change({ start: value.start, end: value.end });
        }
    },
});

const table = useXTable<AdminPayment>({
    id: 'admin-payments',
    columns: [
        { key: 'date', label: 'Date', width: '7rem' },
        { key: 'payer', label: who, hideable: false },
        { key: 'description', label: 'For' },
        { key: 'card', label: 'Card', width: '9rem' },
        { key: 'amount', label: 'Amount', width: '8rem', align: 'end' },
        { key: 'status', label: 'Status', width: '11rem' },
    ],
    search: { placeholder: `${who} or invoice number` },
    mobileKey: 'payer',
    query: props.query,
    onQuery: (query, visit) => {
        const { show, start, end } = props.query;
        const kept = Object.fromEntries(
            Object.entries({ show, start, end }).filter(([, value]) => value),
        );

        router.get(
            paymentsPage().url,
            { ...query, ...kept },
            { ...visit, only: ['payments', 'query'] },
        );
    },
});

/** The CSV of the list as it is filtered now. */
const csv = computed(() => exportPayments({ query: props.query }).url);

const health = computed(() => {
    const { lastAt, failed } = props.webhooks;

    if (failed) {
        return {
            dot: 'bg-destructive',
            text: `${failed} webhook ${failed === 1 ? 'event' : 'events'} failed`,
        };
    }

    if (lastAt) {
        return {
            dot: 'bg-success',
            text: `Webhooks working · last one ${timeAgo(lastAt)}`,
        };
    }

    return {
        dot: 'bg-border-strong',
        text: `Nothing from ${props.provider}'s webhook yet`,
    };
});

/** A card's name, short enough for its little picture. */
const brand = (name: string): string =>
    ({ mastercard: 'MC', 'american express': 'Amex', amex: 'Amex' })[
        name.toLowerCase()
    ] ?? name.slice(0, 4);

const refunding = ref<AdminPayment | null>(null);
const refundOpen = ref(false);

function refund(payment: AdminPayment): void {
    refunding.value = payment;
    refundOpen.value = true;
}
</script>

<template>
    <Head title="Payments" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-5 md:px-2 md:py-4">
        <div class="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
            <div class="flex min-w-0 flex-col gap-1.5 sm:flex-1">
                <h1
                    class="text-[1.875rem] leading-tight font-semibold tracking-[-0.03em] md:text-[2rem]"
                >
                    Payments
                </h1>
                <p class="text-sm text-muted-foreground">
                    Every charge, refund and failed try, as {{ provider }}
                    reports them.
                </p>
            </div>
            <span
                class="inline-flex h-8.5 items-center gap-2 rounded-full border border-border bg-card px-3 text-[0.78125rem] text-muted-foreground"
            >
                <span
                    :class="['size-1.75 rounded-full', health.dot]"
                    aria-hidden="true"
                />
                {{ health.text }}
            </span>
        </div>

        <dl
            class="grid overflow-hidden rounded-card border border-card-border bg-card sm:grid-cols-2 xl:grid-cols-4"
        >
            <div
                v-for="figure in figures"
                :key="figure.label"
                class="flex flex-col gap-1.5 border-border px-5 py-4.5 max-sm:not-first:border-t sm:max-xl:odd:border-r sm:max-xl:nth-[n+3]:border-t xl:not-first:border-l"
            >
                <dt class="text-[0.8125rem] text-muted-foreground">
                    {{ figure.label }}
                </dt>
                <dd
                    :class="[
                        'font-mono text-[1.625rem] leading-8 font-medium tracking-[-0.03em]',
                        figure.danger && 'text-destructive-ink',
                    ]"
                >
                    {{ figure.value }}
                </dd>
                <dd class="text-[0.78125rem] text-muted-foreground">
                    {{ figure.hint }}
                </dd>
            </div>
        </dl>

        <div class="flex flex-wrap items-center gap-2.5">
            <div class="max-w-full">
                <XSelectButton
                    v-model="show"
                    :options="tabs"
                    size="sm"
                    aria-label="Show"
                />
            </div>
            <div class="ml-auto flex items-center gap-2.5">
                <XDatePicker v-model="range" mode="range" presets>
                    <template #trigger>
                        <XButton
                            severity="neutral"
                            scheme="outline"
                            :aria-label="
                                days
                                    ? `Days, ${day(days.start)} – ${day(days.end)}`
                                    : 'Any day, choose days'
                            "
                        >
                            <Calendar class="size-4" />
                            {{
                                days
                                    ? `${day(days.start)} – ${day(days.end)}`
                                    : 'Any day'
                            }}
                        </XButton>
                    </template>
                </XDatePicker>
                <XButton as-child severity="neutral" scheme="outline">
                    <a :href="csv" download>
                        <Download class="size-4" />
                        Export
                    </a>
                </XButton>
            </div>
        </div>

        <XTable
            :table
            :rows="payments.data"
            :meta="payments.meta"
            item-label="payments"
            empty-title="No payments here"
            empty-description="Nothing in these days. Pick other days or another tab."
        >
            <template #cell-date="{ row }">
                <span
                    class="font-mono text-[0.78125rem] text-muted-foreground"
                    >{{ day(row.date) }}</span
                >
            </template>
            <template #cell-payer="{ row }">
                <XLink
                    v-if="row.payer"
                    :href="row.payer.url"
                    class="font-medium hover:underline"
                    >{{ row.payer.name }}</XLink
                >
                <span v-else class="text-muted-foreground">Deleted</span>
            </template>
            <template #cell-description="{ row }">
                <span
                    class="flex flex-wrap items-center gap-2 text-muted-foreground"
                >
                    {{ row.description }}
                    <XBadge v-if="row.oneOff">One-off</XBadge>
                </span>
            </template>
            <template #cell-card="{ row }">
                <span v-if="row.card" class="flex items-center gap-2">
                    <span
                        class="grid h-5 w-8 place-items-center rounded bg-muted text-[0.5625rem] font-bold tracking-wide text-muted-foreground uppercase"
                        aria-hidden="true"
                        >{{ brand(row.card.brand) }}</span
                    >
                    <span class="sr-only">{{ row.card.brand }}</span>
                    <span class="font-mono text-[0.78125rem]"
                        >•• {{ row.card.last4 }}</span
                    >
                </span>
                <span v-else class="text-muted-foreground">—</span>
            </template>
            <template #cell-amount="{ row }">
                <span class="flex flex-col items-end">
                    <span
                        :class="[
                            'font-mono',
                            row.status === 'refunded' && 'line-through',
                            row.status !== 'paid' && 'text-muted-foreground',
                        ]"
                        >{{ row.amount }}</span
                    >
                    <span
                        v-if="row.refunded && row.status !== 'refunded'"
                        class="text-[0.71875rem] text-muted-foreground"
                        >{{ row.refunded }} back</span
                    >
                </span>
            </template>
            <template #cell-status="{ row }">
                <span class="flex flex-col items-start gap-1">
                    <PaymentStatus :payment="row" />
                    <span
                        v-if="row.because"
                        class="text-[0.71875rem] text-muted-foreground"
                        >{{ row.because }}</span
                    >
                </span>
            </template>
            <template #row-actions="{ row }">
                <XTableRowMenu
                    v-if="row.refundable || row.url"
                    :label="`Actions for ${row.payer?.name ?? 'this payment'}, ${day(row.date)}`"
                >
                    <XDropdownMenuItem
                        v-if="row.refundable"
                        :icon="Undo"
                        @select="refund(row)"
                    >
                        Refund…
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-if="row.url"
                        :icon="ExternalLink"
                        :href="row.url"
                        external
                    >
                        Open in {{ provider }}
                    </XDropdownMenuItem>
                </XTableRowMenu>
            </template>
        </XTable>
    </div>

    <RefundDialog v-model:open="refundOpen" :payment="refunding" :provider />
</template>
