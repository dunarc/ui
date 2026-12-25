<script setup lang="ts">
import { Info } from '@dunarc/icons';
import { computed, ref, watch } from 'vue';
import { z } from 'zod';
import { cardName, day } from '@/components/billing/billing';
import SettingsModal from '@/components/settings/SettingsModal.vue';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { formatMoney } from '@/components/x/money';
import { XNumberField } from '@/components/x/number-field';
import { XRadioCards } from '@/components/x/radio-cards';
import { XSelect } from '@/components/x/select';
import { XSwitch } from '@/components/x/switch';
import { refund } from '@/routes/admin/payments';
import type { AdminPayment } from '@/types/admin';

/* Gives a payment back, all of it or a part, to the card it was paid with. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    payment: AdminPayment | null;
    /** Such as "Stripe". */
    provider: string;
}>();

const name = computed(() => props.payment?.payer?.name ?? '');
const left = computed(() => props.payment?.refundable ?? 0);
const money = (minor: number): string =>
    formatMoney(minor, props.payment?.currency);

/** 100 for dollars and 1 for yen, which has no smaller unit. */
const unit = computed(() => {
    const { maximumFractionDigits = 2 } = new Intl.NumberFormat('en', {
        style: 'currency',
        currency: props.payment?.currency ?? 'usd',
    }).resolvedOptions();

    return 10 ** maximumFractionDigits;
});

const reasons = [
    'They asked for it',
    'Charged twice',
    'Charged by mistake',
    'Something did not work',
    'Something else',
].map((text) => ({ value: text, label: text }));

/** Paddle can turn a refund down, so the email about it waits for the admin to ask for it. */
const checks = computed(() => props.provider === 'Paddle');

const how = ref<'all' | 'part'>('all');
/** The part to give back, as people write it: 108.00. */
const part = ref<number | null>(null);
/** The same while it is still being typed, as the field gives its number only when it is left. */
const typed = ref(0);

watch(part, (value) => (typed.value = value ?? 0));

function type(event: Event): void {
    const text = (event.target as HTMLInputElement).value;

    typed.value = Number(text.replace(/[^\d.]/g, '')) || 0;
}

const form = useXForm(
    z.object({
        amount: z.number(),
        reason: z.string(),
        email: z.boolean(),
    }),
    { amount: 0, reason: reasons[0].value, email: true },
);

const amount = computed(() =>
    how.value === 'all' ? left.value : Math.round(typed.value * unit.value),
);

watch(open, (isOpen) => {
    if (isOpen) {
        how.value = 'all';
        part.value = null;
        typed.value = 0;
        form.reset();
        form.email = !checks.value;
        form.clearErrors();
    }
});

watch(amount, () => form.clearErrors('amount'));

const about = computed(() => {
    const payment = props.payment;

    if (!payment) {
        return '';
    }

    const card = payment.card
        ? ` with ${cardName({ ...payment.card, expires: null })}`
        : '';

    return `${payment.description} · paid ${day(payment.date)}${card}`;
});

function submit(): void {
    if (!props.payment) {
        return;
    }

    if (amount.value < 1 || amount.value > left.value) {
        form.setError('amount', `Pick an amount up to ${money(left.value)}.`);

        return;
    }

    form.amount = amount.value;
    form.submit(refund({ invoice: props.payment.id }), {
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    });
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        :title="`Refund ${name}`"
        :description="about"
        :persistent="form.processing"
        @open-auto-focus="$event.preventDefault()"
    >
        <form
            id="refund-form"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="submit"
        >
            <XRadioCards
                v-model="how"
                aria-label="How much"
                :options="[
                    {
                        value: 'all',
                        label: payment?.refunded
                            ? 'What is left of it'
                            : 'All of it',
                        description: money(left),
                    },
                    {
                        value: 'part',
                        label: 'Part of it',
                        description: 'You choose the amount',
                    },
                ]"
            />
            <!-- No max: the field would lower too much to it by itself, and give back what nobody typed. -->
            <XNumberField
                v-if="how === 'part'"
                v-model="part"
                label="Amount"
                :hint="`Of ${money(left)}`"
                :min="0"
                :format="{
                    style: 'currency',
                    currency: payment?.currency ?? 'usd',
                    currencyDisplay: 'narrowSymbol',
                }"
                required
                :error="form.errors.amount"
                @input="type"
            />
            <XSelect
                v-model="form.reason"
                label="Reason"
                :options="reasons"
                :error="form.errors.reason"
            />
            <XSwitch
                v-model="form.email"
                :label="`Email ${name} about it`"
                :hint="
                    checks
                        ? 'Paddle can still turn the refund down'
                        : 'With the amount and a credit note'
                "
                reverse
            />
            <p
                class="flex gap-2.5 rounded-xl border border-border bg-muted/40 px-3.5 py-3 text-[0.8125rem] text-muted-foreground"
            >
                <Info class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                    The money goes back to the card in 5 to 10 days. Their plan
                    stays as it is.
                    <template v-if="checks">
                        Paddle looks at some refunds before it sends them.
                    </template>
                </span>
            </p>
        </form>

        <template #footer-start>Saved in the audit log</template>
        <template #footer>
            <XButton
                severity="neutral"
                scheme="ghost"
                :disabled="form.processing"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton
                type="submit"
                form="refund-form"
                :loading="form.processing"
            >
                {{ amount ? `Refund ${money(amount)}` : 'Refund' }}
            </XButton>
        </template>
    </SettingsModal>
</template>
