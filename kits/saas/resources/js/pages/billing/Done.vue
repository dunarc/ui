<script setup lang="ts">
import {
    ArrowRight,
    CircleCheck,
    CreditCard,
    Download,
    FileCsv,
    Milestone,
} from '@dunarc/icons';
// @kit teams
import { ShieldUser, UserPlus } from '@dunarc/icons';
// @end
import { Head, router, usePage } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Component } from 'vue';
import { cardName, longDay, money } from '@/components/billing/billing';
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';
import { XLink } from '@/components/x/link';
import { XLoader } from '@/components/x/loaders';
import { show as invoice } from '@/routes/billing/invoices';
import { importMethod, index as projects } from '@/routes/projects';
import { show as settingsPage } from '@/routes/settings';
import type { PaymentDone } from '@/types/billing';

/*
 * Payment done. The provider confirms the payment with a webhook, which can take a few seconds after it sends
 * people back here, so the page asks again until the plan is running.
 */
defineOptions({ layout: {} });

const props = defineProps<{ done: PaymentDone | null }>();

const page = usePage();
const { fire } = useXConfetti();
const waitedTooLong = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
let tries = 0;

function stop(): void {
    clearInterval(timer);
}

onMounted(() => {
    if (props.done) {
        fire();

        return;
    }

    timer = setInterval(() => {
        tries++;

        if (tries > 20) {
            stop();
            waitedTooLong.value = true;

            return;
        }

        router.reload({ only: ['done'] });
    }, 1500);
});

watch(
    () => props.done,
    (done) => {
        if (done) {
            stop();
            fire();
        }
    },
);

onBeforeUnmount(stop);

const firstName = computed(
    () => page.props.auth.user?.name.split(' ')[0] ?? 'you',
);

const thanks = computed(() => {
    const done = props.done;

    if (!done) {
        return '';
    }

    const room = done.seats
        ? `, for all ${done.seats} ${done.seats === 1 ? 'seat' : 'seats'}`
        : '';

    return `Thanks, ${firstName.value}. Everything in ${done.plan.name} is open now${room}. We sent the receipt to ${done.email}.`;
});

/* What the plan opens, for the links under the receipt. */
const features: {
    allows: string;
    name: string;
    note: string;
    icon: Component;
    href: () => string;
}[] = [
    {
        allows: 'milestones',
        name: 'Milestones',
        note: 'Split a project into dated steps.',
        icon: Milestone,
        href: () => projects().url,
    },
    {
        allows: 'import',
        name: 'CSV import',
        note: 'Bring projects over from a sheet.',
        icon: FileCsv,
        href: () => importMethod().url,
    },
    // @kit teams
    {
        allows: 'admins',
        name: 'Admins',
        note: 'Share the running of the team.',
        icon: ShieldUser,
        href: () => settingsPage({ section: 'members' }).url,
    },
    // @end
];

const opened = computed(() =>
    features.filter((feature) =>
        props.done?.plan.allows.includes(feature.allows),
    ),
);

/** Seats paid for that no one has yet. */
const room = computed(() =>
    props.done?.seats ? props.done.seats - props.done.members : 0,
);
</script>

<template>
    <Head :title="done ? `You are on ${done.plan.name}` : 'Payment done'" />

    <div
        aria-hidden="true"
        class="absolute inset-x-0 top-0 -z-10 h-130 bg-[radial-gradient(60%_70%_at_50%_0%,color-mix(in_oklab,var(--color-primary)_10%,transparent),transparent_70%)]"
    />

    <div
        v-if="done"
        class="mx-auto flex w-full max-w-160 flex-col items-center gap-7 px-5 py-14"
    >
        <div class="flex flex-col items-center gap-4 text-center">
            <span
                class="grid size-19 place-items-center rounded-full bg-success-ink/10 text-success-ink"
            >
                <CircleCheck class="size-9" aria-hidden="true" />
            </span>
            <h1 class="text-[2.25rem] font-semibold tracking-tight">
                {{ done.payer }} is on {{ done.plan.name }}
            </h1>
            <p class="max-w-lg text-base leading-relaxed text-muted-foreground">
                {{ thanks }}
            </p>
        </div>

        <div
            class="w-full overflow-hidden rounded-2xl border border-border bg-card"
        >
            <dl
                class="grid divide-border sm:grid-cols-3 sm:divide-x max-sm:divide-y"
            >
                <div class="flex flex-col gap-1.5 px-5.5 py-4.5">
                    <dt class="text-xs text-muted-foreground">Paid today</dt>
                    <dd class="text-xl font-medium tabular-nums">
                        {{
                            done.paid !== null
                                ? money(done.paid, done.currency)
                                : '—'
                        }}
                    </dd>
                </div>
                <div class="flex flex-col gap-1.5 px-5.5 py-4.5">
                    <dt class="text-xs text-muted-foreground">Card</dt>
                    <dd
                        class="flex items-center gap-2 pt-1 text-[0.9375rem] tabular-nums"
                    >
                        <template v-if="done.card">
                            <CreditCard
                                class="size-4.5 text-muted-foreground"
                                aria-hidden="true"
                            />
                            {{ cardName(done.card) }}
                        </template>
                        <template v-else>—</template>
                    </dd>
                </div>
                <div class="flex flex-col gap-1.5 px-5.5 py-4.5">
                    <dt class="text-xs text-muted-foreground">Renews</dt>
                    <dd class="pt-1 text-[0.9375rem] tabular-nums">
                        {{ done.renewsAt ? longDay(done.renewsAt) : '—' }}
                    </dd>
                </div>
            </dl>
            <div
                v-if="done.invoice"
                class="flex items-center gap-3 border-t border-border bg-muted/40 px-5.5 py-3"
            >
                <span class="text-[0.8125rem] text-muted-foreground"
                    >Invoice
                    <span class="font-mono">{{
                        done.invoice.number
                    }}</span></span
                >
                <XButton
                    as-child
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    class="ms-auto"
                >
                    <a
                        :href="invoice({ invoice: done.invoice.id }).url"
                        target="_blank"
                        rel="noopener"
                    >
                        <Download class="size-4" aria-hidden="true" />
                        Download PDF
                    </a>
                </XButton>
            </div>
        </div>

        <section
            v-if="opened.length"
            aria-labelledby="done-new"
            class="flex w-full flex-col gap-3.5"
        >
            <h2
                id="done-new"
                class="text-[0.8125rem] font-medium text-muted-foreground"
            >
                New for your team
            </h2>
            <div class="grid gap-3 sm:grid-cols-3">
                <XLink
                    v-for="feature in opened"
                    :key="feature.allows"
                    :href="feature.href()"
                    class="flex flex-col gap-2.5 rounded-card border border-border bg-card p-4 transition-colors hover:bg-muted/50"
                >
                    <span
                        class="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary-ink"
                    >
                        <component
                            :is="feature.icon"
                            class="size-4.5"
                            aria-hidden="true"
                        />
                    </span>
                    <span class="text-sm font-medium">{{ feature.name }}</span>
                    <span
                        class="text-xs leading-normal text-muted-foreground"
                        >{{ feature.note }}</span
                    >
                </XLink>
            </div>
        </section>

        <div class="flex flex-wrap justify-center gap-2.5">
            <!-- @kit teams -->
            <XButton
                v-if="room > 0"
                as-child
                severity="neutral"
                scheme="outline"
            >
                <XLink :href="settingsPage({ section: 'members' }).url">
                    <UserPlus class="size-4" aria-hidden="true" />
                    Invite {{ room }} more
                    {{ room === 1 ? 'person' : 'people' }}
                </XLink>
            </XButton>
            <!-- @end -->
            <XButton as-child>
                <XLink :href="projects().url">
                    Go to your projects
                    <ArrowRight class="size-4" aria-hidden="true" />
                </XLink>
            </XButton>
        </div>
    </div>

    <div
        v-else
        role="status"
        class="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-5 py-24 text-center"
    >
        <template v-if="!waitedTooLong">
            <XLoader size="lg" label="Confirming your payment" />
            <h1 class="text-xl font-semibold">Confirming your payment</h1>
            <p class="text-sm text-muted-foreground">
                This takes a few seconds. You can leave this page: the plan
                starts as soon as the payment is confirmed.
            </p>
        </template>
        <template v-else>
            <h1 class="text-xl font-semibold">
                The payment is still on its way
            </h1>
            <p class="text-sm text-muted-foreground">
                The plan starts as soon as it is confirmed, and we email you
                then. If the card was declined, nothing was charged.
            </p>
            <XButton as-child severity="neutral" scheme="outline">
                <XLink :href="settingsPage({ section: 'billing' }).url"
                    >Go to Billing</XLink
                >
            </XButton>
        </template>
    </div>
</template>
