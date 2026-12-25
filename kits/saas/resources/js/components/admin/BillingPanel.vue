<script setup lang="ts">
import {
    CalendarPlus,
    CircleX,
    ExternalLink,
    Refresh,
    Tag,
} from '@dunarc/icons';
import { computed, ref, type Component } from 'vue';
import { day, longDay } from '@/components/billing/billing';
import { XAlert } from '@/components/x/alert';
import { XSelectButton } from '@/components/x/select-button';
import { help } from '@/routes/admin/payers';
import type { AdminBilling } from '@/types/admin';
import HelpTile from './HelpTile.vue';
import PaymentStatus from './PaymentStatus.vue';
import ReasonDialog from './ReasonDialog.vue';
import { useAdminAction } from './useAdminAction';

/*
 * The plan and payments of whoever pays, and what an admin can do for them. Teams shows it in its panel, and without
 * teams it is on each person's page.
 */
const props = defineProps<{
    billing: AdminBilling;
    /** Who pays, such as "Lagos Ride Co". */
    name: string;
}>();

defineSlots<{
    /** More tiles under Help, such as Sign in as. */
    help?: () => unknown;
}>();

const act = useAdminAction();
const action = computed(() => help({ payer: props.billing.id }));
const can = (what: AdminBilling['can'][number]): boolean =>
    props.billing.can.includes(what);

const plan = computed(() =>
    props.billing.period
        ? `${props.billing.plan}, ${props.billing.period}`
        : props.billing.plan,
);

// @kit teams
const seats = computed(() => {
    const { taken, of } = props.billing.seats;

    return of === null ? String(taken) : `${taken} of ${of}`;
});
// @end

/** Under the failed payment: why, and when the next try is. */
const failure = computed(() => {
    const failed = props.billing.failed;

    if (!failed) {
        return '';
    }

    return [
        failed.because ? `${failed.because}.` : '',
        failed.next
            ? `${props.billing.provider} tries again on ${day(failed.next)}.`
            : 'There is no next try.',
    ]
        .filter(Boolean)
        .join(' ');
});

/** The end of the time an admin gave, unless a cancelled plan goes on for longer than that anyway. */
const kept = computed(() => {
    const { extraTime, endsAt } = props.billing;

    return extraTime && (!endsAt || extraTime > endsAt) ? extraTime : null;
});

/* More time, a discount and cancelling ask why first. */
type Asking = 'more-time' | 'discount' | 'cancel';
const asking = ref<Asking | null>(null);
const askingOpen = computed({
    get: () => asking.value !== null,
    set: (open) => !open && (asking.value = null),
});

const days = ref(14);
const percent = ref(20);

type Dialog = {
    title: string;
    icon: Component;
    tone: 'primary' | 'danger';
    outcomes: string[];
    button: string;
    placeholder: string;
    data: Record<string, string | number>;
};

const dialog = computed((): Dialog => {
    const { plan, provider, renewsAt } = props.billing;

    if (asking.value === 'discount') {
        return {
            title: `Give ${props.name} a discount`,
            icon: Tag,
            tone: 'primary',
            outcomes: [
                `${percent.value}% comes off the next payment${renewsAt ? `, on ${longDay(renewsAt)}` : ''}, and only that one.`,
                `${provider} takes it off by itself. They have no code to type.`,
            ],
            button: `Give ${percent.value}% off`,
            placeholder: 'Such as: sorry for the outage on Monday',
            data: { action: 'discount', percent: percent.value },
        };
    }

    if (asking.value === 'cancel') {
        return {
            title: `Cancel ${plan} for ${props.name}?`,
            icon: CircleX,
            tone: 'danger',
            outcomes: [
                renewsAt
                    ? `${plan} stays on until ${longDay(renewsAt)}, and is not paid for again.`
                    : `${plan} stays on until the end of the time paid for.`,
                'Nothing is deleted, and they can resume it until then.',
                'No money goes back. Refund a payment on the Payments page.',
            ],
            button: 'Cancel plan',
            placeholder: 'Such as: asked us to by email',
            data: { action: 'cancel' },
        };
    }

    return {
        title: `Give ${props.name} more time`,
        icon: CalendarPlus,
        tone: 'primary',
        outcomes: [
            `${plan} stays on for ${days.value} more days, whether or not a payment goes through.`,
            `${provider} still tries their card as it would have.`,
        ],
        button: `Give ${days.value} days`,
        placeholder: 'Such as: waiting for a new card from the bank',
        data: { action: 'more-time', days: days.value },
    };
});

defineExpose({
    /** Asks why, then cancels the plan. */
    cancel: () => (asking.value = 'cancel'),
});
</script>

<template>
    <div class="flex flex-col gap-5">
        <XAlert
            v-if="billing.failed"
            tone="danger"
            :title="`${billing.failed.amount} failed on ${day(billing.failed.at)}`"
        >
            {{ failure }}
        </XAlert>
        <XAlert
            v-if="kept"
            tone="info"
            :title="`${billing.plan} stays on until ${longDay(kept)}`"
        >
            {{
                billing.endsAt
                    ? 'It is cancelled, and an admin gave them more time.'
                    : 'An admin gave them more time.'
            }}
        </XAlert>
        <XAlert
            v-else-if="billing.endsAt"
            tone="warning"
            :title="`${billing.plan} ends on ${longDay(billing.endsAt)}`"
        >
            It is cancelled, and is not paid for again.
        </XAlert>

        <dl
            class="grid auto-cols-fr grid-flow-col divide-x divide-border overflow-hidden rounded-xl border border-border"
        >
            <div class="flex flex-col gap-1 px-3.5 py-3">
                <dt class="text-xs text-muted-foreground">Plan</dt>
                <dd class="text-sm font-medium">{{ plan }}</dd>
            </div>
            <!-- @kit teams -->
            <div class="flex flex-col gap-1 px-3.5 py-3">
                <dt class="text-xs text-muted-foreground">Seats</dt>
                <dd class="font-mono text-sm">{{ seats }}</dd>
            </div>
            <!-- @end -->
            <div class="flex flex-col gap-1 px-3.5 py-3">
                <dt class="text-xs text-muted-foreground">Paid so far</dt>
                <dd class="font-mono text-sm">{{ billing.paid }}</dd>
            </div>
        </dl>

        <section class="flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-3">
                <h3 class="text-sm font-semibold">Payments</h3>
                <a
                    v-if="billing.providerUrl"
                    :href="billing.providerUrl"
                    target="_blank"
                    rel="noopener"
                    class="flex items-center gap-1 text-[0.8125rem] font-medium text-primary-ink hover:underline"
                >
                    Open in {{ billing.provider }}
                    <ExternalLink class="size-3.5" aria-hidden="true" />
                </a>
            </div>
            <ul
                v-if="billing.payments.length"
                class="divide-y divide-border overflow-hidden rounded-xl border border-border"
            >
                <li
                    v-for="payment in billing.payments"
                    :key="payment.id"
                    class="flex items-center gap-3 px-3.5 py-2.75 text-[0.8125rem]"
                >
                    <span
                        class="flex min-w-0 flex-1 flex-col-reverse gap-0.5 sm:flex-row sm:items-center sm:gap-3"
                    >
                        <span
                            class="w-24 shrink-0 font-mono text-xs text-muted-foreground"
                            >{{ longDay(payment.date) }}</span
                        >
                        <span class="min-w-0 truncate">{{
                            payment.description
                        }}</span>
                    </span>
                    <span class="font-mono">{{ payment.amount }}</span>
                    <span class="flex min-w-18 shrink-0 justify-end">
                        <PaymentStatus :payment />
                    </span>
                </li>
            </ul>
            <p v-else class="text-sm text-muted-foreground">No payments yet.</p>
        </section>

        <section
            v-if="
                can('retry') ||
                can('more-time') ||
                can('discount') ||
                $slots.help
            "
            class="flex flex-col gap-2.5"
        >
            <h3 class="text-sm font-semibold">Help {{ name }}</h3>
            <div class="grid gap-2 sm:grid-cols-2">
                <HelpTile
                    v-if="can('retry')"
                    :icon="Refresh"
                    title="Try the card now"
                    :text="
                        billing.failed?.next
                            ? `Instead of waiting for ${day(billing.failed.next)}`
                            : 'One more try'
                    "
                    @click="act(action, { action: 'retry' })"
                />
                <HelpTile
                    v-if="can('more-time')"
                    :icon="CalendarPlus"
                    title="Give more time"
                    :text="`Keep ${billing.plan} on for some days`"
                    @click="asking = 'more-time'"
                />
                <HelpTile
                    v-if="can('discount')"
                    :icon="Tag"
                    title="Give a discount"
                    text="Off the next payment"
                    @click="asking = 'discount'"
                />
                <slot name="help" />
            </div>
        </section>

        <ReasonDialog
            v-model:open="askingOpen"
            :title="dialog.title"
            :icon="dialog.icon"
            :tone="dialog.tone"
            :outcomes="dialog.outcomes"
            :action
            :button="dialog.button"
            :placeholder="dialog.placeholder"
            :data="dialog.data"
        >
            <XSelectButton
                v-if="asking === 'more-time'"
                v-model="days"
                label="How long"
                :options="
                    [7, 14, 30].map((value) => ({
                        value,
                        label: `${value} days`,
                    }))
                "
                size="sm"
                block
            />
            <XSelectButton
                v-if="asking === 'discount'"
                v-model="percent"
                label="How much"
                :options="
                    [10, 20, 30, 50].map((value) => ({
                        value,
                        label: `${value}%`,
                    }))
                "
                size="sm"
                block
            />
        </ReasonDialog>
    </div>
</template>
