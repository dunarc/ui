<script setup lang="ts">
import { ArrowRight, Check, Star, TicketPercent } from '@dunarc/icons';
import { Head } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { z } from 'zod';
import BillingDetailsFields from '@/components/billing/BillingDetailsFields.vue';
import BillLines from '@/components/billing/BillLines.vue';
import { longDay, money, withQuery } from '@/components/billing/billing';
import { detailsFields, detailsSchema } from '@/components/billing/details';
import { planTotal } from '@/components/billing/plans';
import { useBillPreview } from '@/components/billing/useBillPreview';
import { XAlert } from '@/components/x/alert';
import { XButton } from '@/components/x/button';
import { XChip } from '@/components/x/chip';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XNumberField } from '@/components/x/number-field';
import {
    formatPrice,
    monthlyPrice,
    type XBillingPeriod,
} from '@/components/x/pricing';
import { XRadioCards } from '@/components/x/radio-cards';
import { preview, store } from '@/routes/billing/checkout';
import type { CheckoutPageProps } from '@/types/billing';

/*
 * Checkout: how often to pay, the seats and the billing details, with what it costs from the provider beside
 * them. Continue saves the details and goes to the provider's page to pay, which comes back to Payment done.
 */
defineOptions({ layout: { step: 2 } });

const props = defineProps<CheckoutPageProps>();

const form = useXForm(
    z.object({
        ...detailsSchema,
        plan: z.string(),
        period: z.enum(['month', 'year']),
        seats: z.number().int().min(props.taken),
        code: z.string(),
    }),
    {
        ...detailsFields(props.details),
        plan: props.plan.key,
        period: props.period as XBillingPeriod,
        seats: props.seats,
        code: '',
    },
);

/* How often to pay, with what each costs for the seats. */
const seatsFor = computed(() => (props.plan.perSeat ? form.seats : 1));

const periods = computed(() =>
    (['month', 'year'] as const)
        .filter((period) => props.plan.price?.[period] !== undefined)
        .map((period) => {
            const each = monthlyPrice(props.plan, period) ?? 0;
            const total = planTotal(props.plan, period, seatsFor.value);
            const unit = props.plan.perSeat ? 'a seat' : 'a month';
            const per = period === 'year' ? 'a year' : 'a month';

            return {
                value: period,
                label: period === 'year' ? 'Yearly' : 'Monthly',
                description: `${formatPrice(each, props.currency)} ${unit} · ${money(total, props.currency)} ${per}`,
            };
        }),
);

/** "Save $300": twelve monthly payments against one yearly one. */
const yearlySaves = computed(() => {
    const month = props.plan.price?.month;
    const year = props.plan.price?.year;

    if (month === undefined || year === undefined || month * 12 <= year) {
        return null;
    }

    return formatPrice((month * 12 - year) * seatsFor.value, props.currency);
});

const seatNote = computed(() => {
    const room = form.seats - props.members;
    const people = `${props.payer} has ${props.members} ${props.members === 1 ? 'member' : 'members'}.`;

    if (room <= 0) {
        return `${people} Each one needs a seat.`;
    }

    return `${people} ${room === 1 ? 'One more seat leaves' : `${room} more seats leave`} room to invite.`;
});

/* What it costs, asked again as the choices, the address or the code change. */
const { bill, loading, problem } = useBillPreview(() =>
    withQuery(preview().url, {
        plan: form.plan,
        period: form.period,
        seats: form.seats,
        country: form.country ?? '',
        address: form.address,
        city: form.city,
        code: form.code,
    }),
);

/* A promotion code. */
const addingCode = ref(false);
const typedCode = ref('');

function applyCode(): void {
    form.code = typedCode.value.trim().toUpperCase();
}

function removeCode(): void {
    form.code = '';
    typedCode.value = '';
}

const codeError = computed(() =>
    form.code && bill.value?.code !== form.code
        ? (bill.value?.codeError ?? undefined)
        : undefined,
);

const summary = computed(() => {
    const often = form.period === 'year' ? 'Yearly' : 'Monthly';

    return props.plan.perSeat
        ? `${often} · ${form.seats} ${form.seats === 1 ? 'seat' : 'seats'}`
        : often;
});

const per = computed(() => (form.period === 'year' ? 'a year' : 'a month'));

const end = computed(() => (form.period === 'year' ? 'year' : 'month'));

function pay(): void {
    form.transform((fields) => ({
        ...fields,
        // A code the provider turned down is left out, so it doesn't stop the payment.
        code: codeError.value ? '' : fields.code,
    })).post(store().url);
}
</script>

<template>
    <Head :title="`Move to ${plan.name}`" />

    <form
        class="mx-auto flex w-full max-w-290 flex-wrap justify-center gap-12 px-5 py-11 sm:px-10"
        novalidate
        @submit.prevent="pay"
    >
        <div class="flex max-w-170 min-w-0 flex-[1_1_560px] flex-col gap-8.5">
            <div class="flex flex-col gap-2">
                <h1 class="text-[1.875rem] font-semibold tracking-tight">
                    Move {{ payer }} to {{ plan.name }}
                </h1>
                <p
                    class="text-[0.9375rem] leading-relaxed text-muted-foreground"
                >
                    Check the details, then pay on the next step. You can change
                    any of this later in Settings.
                </p>
            </div>

            <XRadioCards
                v-if="periods.length > 1"
                v-model="form.period"
                label="How often to pay"
                :options="periods"
                :columns="2"
            >
                <template #option="{ option, selected }">
                    <span class="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span class="flex w-full items-center gap-2.5">
                            <span
                                aria-hidden="true"
                                :class="[
                                    'size-4.5 shrink-0 rounded-full border-border-strong',
                                    selected
                                        ? 'border-[5px] border-primary'
                                        : 'border-[1.5px]',
                                ]"
                            ></span>
                            <span class="font-medium">{{ option.label }}</span>
                            <span
                                v-if="option.value === 'year' && yearlySaves"
                                class="ms-auto rounded-full bg-success-ink/10 px-2 py-0.5 text-[0.6875rem] font-medium text-success-ink"
                                >Save {{ yearlySaves }}</span
                            >
                        </span>
                        <!-- Two parts that stay whole, so a long total wraps between them and never inside one. -->
                        <span
                            class="flex flex-wrap gap-x-1.5 ps-7 text-[0.8125rem] text-muted-foreground"
                        >
                            <template
                                v-for="(part, index) in (
                                    option.description ?? ''
                                ).split(' · ')"
                                :key="index"
                            >
                                <span v-if="index > 0" aria-hidden="true"
                                    >·</span
                                >
                                <span class="whitespace-nowrap">{{
                                    part
                                }}</span>
                            </template>
                        </span>
                    </span>
                </template>
            </XRadioCards>

            <section
                v-if="plan.perSeat"
                aria-labelledby="checkout-seats"
                class="flex flex-wrap items-center gap-4 rounded-card border border-border bg-card p-4"
            >
                <span class="flex min-w-56 flex-1 flex-col gap-0.5">
                    <h2 id="checkout-seats" class="text-sm font-medium">
                        Seats
                    </h2>
                    <span class="text-[0.8125rem] text-muted-foreground">{{
                        seatNote
                    }}</span>
                </span>
                <div class="w-36">
                    <XNumberField
                        v-model="form.seats"
                        aria-label="Seats"
                        :min="taken"
                        :max="999"
                        :error="form.errors.seats"
                    />
                </div>
            </section>

            <section
                aria-labelledby="checkout-details"
                class="flex flex-col gap-4"
            >
                <div class="flex flex-col gap-1">
                    <h2
                        id="checkout-details"
                        class="text-[0.9375rem] font-semibold"
                    >
                        Billing details
                    </h2>
                    <span class="text-[0.8125rem] text-muted-foreground"
                        >These go on your invoices. The address sets the
                        tax.</span
                    >
                </div>
                <BillingDetailsFields :form="form" />
            </section>
        </div>

        <aside
            aria-label="Order summary"
            class="flex flex-[0_1_420px] flex-col gap-3.5 self-start"
        >
            <div
                class="overflow-hidden rounded-2xl border border-border bg-card"
            >
                <div
                    class="flex items-center gap-3.5 border-b border-border bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--color-primary)_16%,transparent),transparent_60%)] px-6 py-5.5"
                >
                    <span
                        class="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground"
                    >
                        <Star class="size-5" aria-hidden="true" />
                    </span>
                    <span class="flex flex-col gap-0.5">
                        <span class="font-semibold">{{ plan.name }}</span>
                        <span class="text-[0.8125rem] text-muted-foreground">{{
                            summary
                        }}</span>
                    </span>
                </div>

                <div class="flex flex-col gap-4 px-6 py-4.5">
                    <XAlert v-if="problem" tone="danger">{{ problem }}</XAlert>
                    <BillLines v-else :bill="bill" :loading="loading" />
                    <p
                        v-if="bill?.then && bill.from"
                        class="-mt-1.5 text-end text-xs text-muted-foreground"
                    >
                        Then {{ money(bill.then, bill.currency) }} {{ per }},
                        from {{ longDay(bill.from) }}
                    </p>
                    <p
                        v-if="bill?.taxLater"
                        class="text-xs text-muted-foreground"
                    >
                        Any tax is added on {{ provider }}'s page, from your
                        address.
                    </p>

                    <div v-if="form.code && !codeError">
                        <XChip
                            :label="form.code"
                            tone="success"
                            removable
                            @remove="removeCode"
                        />
                    </div>
                    <div v-else-if="addingCode" class="flex items-start gap-2">
                        <div class="min-w-0 flex-1">
                            <XInput
                                v-model="typedCode"
                                aria-label="Promotion code"
                                placeholder="Code"
                                autocomplete="off"
                                :error="codeError"
                                @keydown.enter.prevent="applyCode"
                            />
                        </div>
                        <XButton
                            severity="neutral"
                            scheme="outline"
                            :disabled="!typedCode.trim()"
                            @click="applyCode"
                        >
                            Apply
                        </XButton>
                    </div>
                    <XButton
                        v-else
                        severity="primary"
                        scheme="link"
                        class="self-start px-0"
                        @click="addingCode = true"
                    >
                        <TicketPercent class="size-4" aria-hidden="true" />
                        Add a code
                    </XButton>
                </div>

                <div class="flex flex-col gap-3 px-6 pb-5.5">
                    <XButton
                        type="submit"
                        size="lg"
                        block
                        :loading="form.processing"
                        :disabled="Boolean(problem)"
                    >
                        {{ local ? 'Start the plan' : 'Continue to payment' }}
                        <ArrowRight class="size-4" aria-hidden="true" />
                    </XButton>
                    <p
                        class="text-center text-xs leading-normal text-muted-foreground"
                    >
                        {{
                            local
                                ? 'This app has no payment keys yet, so nothing is charged. The plan starts here only.'
                                : `You enter your card on ${provider}'s own page, then come straight back here.`
                        }}
                    </p>
                </div>
            </div>

            <ul
                class="flex flex-col gap-2.5 px-1.5 py-1 text-[0.8125rem] text-muted-foreground"
            >
                <li class="flex gap-2.5">
                    <Check
                        class="mt-0.5 size-4 shrink-0 text-primary-ink"
                        aria-hidden="true"
                    />
                    Cancel whenever you like, and keep {{ plan.name }} to the
                    end of the {{ end }}
                </li>
                <li v-if="plan.perSeat" class="flex gap-2.5">
                    <Check
                        class="mt-0.5 size-4 shrink-0 text-primary-ink"
                        aria-hidden="true"
                    />
                    Add seats later and pay only for the days left
                </li>
                <li class="flex gap-2.5">
                    <Check
                        class="mt-0.5 size-4 shrink-0 text-primary-ink"
                        aria-hidden="true"
                    />
                    Invoices land in your inbox and in Settings
                </li>
            </ul>
        </aside>
    </form>
</template>
