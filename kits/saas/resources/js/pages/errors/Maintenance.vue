<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { Head, useHttp, usePage } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import ErrorBadge from '@/components/errors/ErrorBadge.vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XStarfield } from '@/components/x/starfield';
import { notify } from '@/routes/maintenance';
import type { ErrorProps } from '@/types';

type Step = {
    label: string;
    state: 'done' | 'now' | 'next';
    at: string | null;
};

const props = defineProps<{
    /** From php artisan app:maintenance:plan, and the time from php artisan down --retry. */
    plan: {
        message: string | null;
        steps: Step[];
        progress: number | null;
        startedAt: string | null;
        backAt: string | null;
    };
}>();

const page = usePage<ErrorProps>();
const form = useHttp({ email: '' });
const subscribed = ref<string | null>(null);
/** Zero until the page is in the browser, so the server and the browser draw the same first page. */
const now = ref(0);

const R = 150;
const LENGTH = 2 * Math.PI * R;

const started = computed(() =>
    props.plan.startedAt ? new Date(props.plan.startedAt).getTime() : null,
);
const back = computed(() =>
    props.plan.backAt ? new Date(props.plan.backAt).getTime() : null,
);
const minutesLeft = computed(() =>
    back.value === null
        ? null
        : Math.max(0, Math.ceil((back.value - now.value) / 60_000)),
);

/** How far round the ring is: the time gone, or the steps done when there is no time. */
const done = computed(() => {
    if (
        started.value !== null &&
        back.value !== null &&
        back.value > started.value
    ) {
        return Math.min(
            1,
            Math.max(
                0.02,
                (now.value - started.value) / (back.value - started.value),
            ),
        );
    }

    const steps = props.plan.steps;

    if (steps.length === 0) {
        return 0.5;
    }

    const finished = steps.filter((step) => step.state === 'done').length;

    return Math.max(0.02, finished / steps.length);
});

const dash = computed(
    () => `${(LENGTH * done.value).toFixed(1)} ${LENGTH.toFixed(1)}`,
);
const knob = computed(() => {
    const angle = -Math.PI / 2 + done.value * 2 * Math.PI;

    return {
        x: 190 + R * Math.cos(angle),
        y: 190 + R * Math.sin(angle),
    };
});

function clock(iso: string | number, zone = false): string {
    if (now.value === 0) {
        return '';
    }

    return new Date(iso).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        ...(zone && { timeZoneName: 'short' }),
    });
}

async function subscribe(): Promise<void> {
    await form.post(notify().url, {
        onSuccess: () => {
            subscribed.value = form.email;
            form.reset();
        },
    });
}

let timer: number | undefined;
let ticks = 0;

onMounted(() => {
    now.value = Date.now();
    timer = window.setInterval(() => {
        now.value = Date.now();
        ticks += 1;

        // Look again every minute, so the steps move on and the app opens once it is back.
        if (ticks % 60 === 0 && !form.email) {
            window.location.reload();
        }
    }, 1000);
});

onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
    <Head title="Down for maintenance" />

    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
        <XStarfield
            fade="top"
            :opacity="0.7"
            class="absolute inset-x-0 top-0 h-[44rem]"
        />
        <div
            class="absolute top-[43rem] left-1/2 -ml-[81.25rem] size-[162.5rem] rounded-full bg-background shadow-[0_-2px_0_color-mix(in_oklab,var(--color-primary)_70%,white),0_-30px_120px_-10px_color-mix(in_oklab,var(--color-primary)_60%,transparent),0_-120px_260px_-40px_color-mix(in_oklab,var(--color-primary)_35%,transparent)]"
        />
    </div>

    <main
        class="relative grid flex-1 items-center gap-10 px-6 pb-30 sm:px-10 lg:grid-cols-[1.1fr_1fr] lg:px-30"
    >
        <div class="flex flex-col gap-5.5">
            <ErrorBadge class="self-start"
                >503 · Planned maintenance</ErrorBadge
            >
            <h1
                class="text-[2.25rem] leading-[1.04] font-semibold tracking-[-0.045em] sm:text-[3.125rem]"
            >
                {{ page.props.name }} is getting<br />an upgrade
            </h1>
            <p
                class="max-w-118 text-[1.03rem] leading-relaxed text-muted-foreground"
            >
                <template v-if="plan.message">{{ plan.message }}&nbsp;</template
                >Nothing is lost, and everything will be where you left it.
            </p>

            <ol
                v-if="plan.steps.length"
                aria-label="Progress"
                class="mt-1.5 flex max-w-118 flex-col gap-3 text-[0.9rem]"
            >
                <li
                    v-for="step in plan.steps"
                    :key="step.label"
                    :class="[
                        'flex items-center gap-3',
                        step.state === 'now' && 'font-medium',
                        step.state === 'next' && 'text-muted-foreground',
                    ]"
                >
                    <span
                        v-if="step.state === 'done'"
                        class="grid size-6 place-items-center rounded-full bg-success/20"
                    >
                        <Check class="size-3.5 text-success" />
                    </span>
                    <svg
                        v-else-if="step.state === 'now'"
                        class="size-6 animate-spin [animation-duration:2s]"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="9"
                            class="stroke-border-strong"
                            stroke-width="2.4"
                        />
                        <path
                            d="M12 3a9 9 0 0 1 9 9"
                            class="stroke-primary"
                            stroke-width="2.4"
                            stroke-linecap="round"
                        />
                    </svg>
                    <span
                        v-else
                        class="size-6 rounded-full ring-[1.5px] ring-border-strong ring-inset"
                    />
                    {{ step.label }}
                    <span
                        v-if="step.state === 'done' && step.at"
                        class="ml-auto font-mono text-[0.78rem] text-muted-foreground"
                        >{{ clock(step.at) }}</span
                    >
                    <span
                        v-else-if="
                            step.state === 'now' && plan.progress !== null
                        "
                        class="ml-auto font-mono text-[0.78rem] text-primary-ink"
                        >{{ plan.progress }}%</span
                    >
                </li>
            </ol>

            <p
                v-if="subscribed"
                role="status"
                class="mt-2.5 flex max-w-118 items-center gap-2.5 text-sm text-muted-foreground"
            >
                <Check class="size-4 text-success" />We will email
                <b class="font-medium text-foreground">{{ subscribed }}</b> once
                it is back.
            </p>
            <form
                v-else
                class="mt-2.5 flex max-w-118 items-start gap-2 max-sm:flex-col"
                novalidate
                @submit.prevent="subscribe"
            >
                <div class="w-full flex-1">
                    <XInput
                        v-model="form.email"
                        type="email"
                        aria-label="Your email"
                        placeholder="you@company.com"
                        autocomplete="email"
                        :error="form.errors.email"
                    />
                </div>
                <XButton
                    type="submit"
                    :loading="form.processing"
                    class="shrink-0 bg-foreground text-background hover:bg-foreground/90 max-sm:w-full"
                >
                    Email me when it's back
                </XButton>
            </form>
        </div>

        <div class="flex justify-center max-lg:order-first">
            <div
                role="img"
                :aria-label="
                    minutesLeft === null
                        ? 'Back soon'
                        : `About ${minutesLeft} minutes left`
                "
                class="relative size-60 sm:size-95"
            >
                <svg
                    viewBox="0 0 380 380"
                    aria-hidden="true"
                    class="absolute inset-0 size-full"
                >
                    <defs>
                        <linearGradient
                            id="maintenance-ring"
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="1"
                        >
                            <stop
                                offset="0"
                                style="
                                    stop-color: color-mix(
                                        in oklab,
                                        var(--color-primary) 55%,
                                        white
                                    );
                                "
                            />
                            <stop
                                offset="1"
                                style="stop-color: var(--color-primary)"
                            />
                        </linearGradient>
                    </defs>
                    <circle
                        cx="190"
                        cy="190"
                        r="176"
                        fill="none"
                        class="stroke-border"
                        stroke-width="1"
                        stroke-dasharray="2 6"
                    />
                    <circle
                        cx="190"
                        cy="190"
                        :r="R"
                        fill="none"
                        class="stroke-border"
                        stroke-width="12"
                    />
                    <circle
                        cx="190"
                        cy="190"
                        :r="R"
                        fill="none"
                        stroke="url(#maintenance-ring)"
                        stroke-width="12"
                        stroke-linecap="round"
                        :stroke-dasharray="dash"
                        transform="rotate(-90 190 190)"
                    />
                    <circle
                        :cx="knob.x"
                        :cy="knob.y"
                        r="10"
                        class="fill-background stroke-primary"
                        stroke-width="4"
                    />
                </svg>
                <div
                    class="absolute inset-0 flex flex-col items-center justify-center gap-1"
                >
                    <template v-if="minutesLeft !== null && minutesLeft > 0">
                        <span class="text-[0.8125rem] text-muted-foreground"
                            >Back in about</span
                        >
                        <span class="flex items-baseline gap-1.5">
                            <span
                                class="font-mono text-[3.5rem] leading-none font-medium tracking-[-0.06em] sm:text-[5.5rem]"
                                >{{ minutesLeft }}</span
                            >
                            <span class="text-lg text-muted-foreground"
                                >min</span
                            >
                        </span>
                        <span
                            v-if="back"
                            class="font-mono text-[0.8125rem] text-muted-foreground"
                            >around {{ clock(back, true) }}</span
                        >
                    </template>
                    <template v-else>
                        <span class="text-[0.8125rem] text-muted-foreground"
                            >We will be</span
                        >
                        <span
                            class="text-[2rem] font-semibold tracking-[-0.04em] sm:text-[2.75rem]"
                            >back soon</span
                        >
                    </template>
                </div>
            </div>
        </div>
    </main>

    <footer
        v-if="plan.startedAt || page.props.links.status"
        class="absolute inset-x-0 bottom-6.5 z-10 flex flex-wrap justify-center gap-x-2 px-6 text-center text-[0.8125rem] text-muted-foreground"
    >
        <span v-if="plan.startedAt"
            >Started at
            <span class="font-mono">{{ clock(plan.startedAt) }}</span></span
        >
        <span
            v-if="plan.startedAt && page.props.links.status"
            aria-hidden="true"
            >·</span
        >
        <span v-if="page.props.links.status">
            We post updates on the
            <a
                :href="page.props.links.status"
                target="_blank"
                rel="noopener noreferrer"
                class="text-foreground/80 underline underline-offset-3"
                >status page</a
            >
        </span>
    </footer>
</template>
