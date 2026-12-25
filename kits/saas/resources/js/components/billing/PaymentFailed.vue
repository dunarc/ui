<script setup lang="ts">
import { CreditCard, RotateForward, TriangleAlert } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
import { card as cardPage } from '@/routes/billing';
import { elsewhere, retry } from '@/routes/billing/payment';
import type { FailedPayment } from '@/types';
import { cardName, day, daysUntil, money } from './billing';

/*
 * The top of Settings › Billing while a payment has failed: what happened, when the provider tries again, and
 * ways to pay now.
 */
const props = defineProps<{
    failed: FailedPayment;
    free: string;
    provider: string;
    /** Who was told, such as "the owner and admins". */
    told: string;
}>();

const trying = ref(false);

const ordinal = (n: number) =>
    ['first', 'second', 'third', 'fourth'][n - 1] ?? `${n}th`;

const nextIn = computed(() => {
    if (!props.failed.nextAttemptAt) {
        return '';
    }

    const days = daysUntil(props.failed.nextAttemptAt);

    if (days <= 0) {
        return 'Today, with the card on file';
    }

    return `In ${days} ${days === 1 ? 'day' : 'days'}, with the card on file`;
});

/** Another card: the provider's page for this invoice, or for the card on file. */
const elsewhereUrl = computed(() =>
    props.failed.canPayElsewhere ? elsewhere().url : cardPage().url,
);

function tryAgain(): void {
    router.post(
        retry().url,
        {},
        {
            preserveScroll: true,
            onStart: () => (trying.value = true),
            onFinish: () => (trying.value = false),
        },
    );
}
</script>

<template>
    <div class="flex flex-col gap-4">
        <section
            aria-labelledby="failed-title"
            class="overflow-hidden rounded-2xl border border-destructive-ink/25 bg-card"
        >
            <div
                class="flex flex-wrap items-center gap-3.5 border-b border-border bg-destructive-ink/[0.05] px-5 py-4"
            >
                <span
                    class="grid size-10 shrink-0 place-items-center rounded-xl bg-destructive-ink/10 text-destructive-ink"
                >
                    <TriangleAlert class="size-5" aria-hidden="true" />
                </span>
                <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <h3 id="failed-title" class="font-semibold">
                        Payment failed
                    </h3>
                    <span class="text-[0.8125rem] text-muted-foreground"
                        >{{ failed.description }} ·
                        <span class="tabular-nums">{{
                            money(failed.amount, failed.currency)
                        }}</span>
                        <template v-if="failed.card">
                            · {{ cardName(failed.card) }}</template
                        ></span
                    >
                </span>
                <XBadge tone="danger">Past due</XBadge>
            </div>
            <p class="px-5 pt-4 text-sm leading-relaxed text-muted-foreground">
                The bank said no. That is often a spending limit on the card.
                Nothing is locked yet: we try again on our own, and
                {{ failed.plan }} stays on until the last try.
            </p>
            <ol aria-label="Tries" class="flex flex-col px-5 pt-3 pb-5">
                <li class="flex gap-3.5">
                    <span class="flex w-5.5 flex-col items-center">
                        <span
                            class="grid size-5.5 place-items-center rounded-full bg-destructive text-destructive-foreground"
                        >
                            <TriangleAlert class="size-3" aria-hidden="true" />
                        </span>
                        <span class="my-1 w-px flex-1 bg-border" />
                    </span>
                    <span class="flex flex-col gap-0.5 pb-4">
                        <span class="text-sm font-medium"
                            >{{ day(failed.failedAt) }} ·
                            {{ ordinal(failed.attempts) }} try</span
                        >
                        <span class="text-xs text-muted-foreground"
                            >Declined. We emailed {{ told }}.</span
                        >
                    </span>
                </li>
                <li v-if="failed.nextAttemptAt" class="flex gap-3.5">
                    <span class="flex w-5.5 flex-col items-center">
                        <span
                            class="size-5.5 rounded-full border-2 border-primary bg-card ring-4 ring-primary/15"
                        />
                        <span class="my-1 w-px flex-1 bg-border" />
                    </span>
                    <span class="flex flex-col gap-0.5 pb-4">
                        <span class="text-sm font-medium"
                            >{{ day(failed.nextAttemptAt) }} · next try</span
                        >
                        <span class="text-xs text-muted-foreground">{{
                            nextIn
                        }}</span>
                    </span>
                </li>
                <li class="flex gap-3.5">
                    <span class="flex w-5.5 flex-col items-center">
                        <span
                            class="size-5.5 rounded-full border-2 border-border bg-muted"
                        />
                    </span>
                    <span class="flex flex-col gap-0.5">
                        <span class="text-sm font-medium">{{
                            failed.nextAttemptAt
                                ? 'If every try fails'
                                : 'That was the last try'
                        }}</span>
                        <span class="text-xs text-muted-foreground"
                            >You move to {{ free }}. Nothing is deleted.</span
                        >
                    </span>
                </li>
            </ol>
        </section>

        <section
            aria-labelledby="fix-title"
            class="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
        >
            <h3 id="fix-title" class="text-[0.9375rem] font-semibold">
                Fix it now
            </h3>
            <div class="grid gap-2.5 sm:grid-cols-2">
                <XButton as-child block>
                    <XLink :href="elsewhereUrl">
                        <CreditCard class="size-4" aria-hidden="true" />
                        Pay with another card
                    </XLink>
                </XButton>
                <XButton
                    v-if="failed.card"
                    block
                    severity="neutral"
                    scheme="outline"
                    :loading="trying"
                    @click="tryAgain"
                >
                    <RotateForward class="size-4" aria-hidden="true" />
                    Try •••• {{ failed.card.last4 }} again
                </XButton>
            </div>
            <p class="text-xs leading-normal text-muted-foreground">
                If your bank asks you to confirm, {{ provider }}'s page opens
                for that.
            </p>
        </section>
    </div>
</template>
