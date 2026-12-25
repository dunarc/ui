<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import ErrorBadge from '@/components/errors/ErrorBadge.vue';
import { XButton } from '@/components/x/button';
import type { ErrorProps } from '@/types';

const props = defineProps<{
    /** From the Retry-After header Laravel's throttle sends. */
    seconds: number;
}>();

const page = usePage<ErrorProps>();
const left = ref(props.seconds);
const label = computed(
    () =>
        `${Math.floor(left.value / 60)}:${String(left.value % 60).padStart(2, '0')}`,
);

/* The speed dial: calm, busy, then too fast, with the needle past the limit. */
const CX = 210;
const CY = 220;
const R = 180;

function point(fraction: number, radius: number): [string, string] {
    const angle = Math.PI + fraction * Math.PI;

    return [
        (CX + radius * Math.cos(angle)).toFixed(1),
        (CY + radius * Math.sin(angle)).toFixed(1),
    ];
}

function arc(from: number, to: number): string {
    const [x0, y0] = point(from, R);
    const [x1, y1] = point(to, R);

    return `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}`;
}

const ticks = Array.from({ length: 19 }, (_, index) => {
    const [a, b] = point((index + 1) / 20, R - 14);
    const [c, d] = point((index + 1) / 20, R + 14);

    return `M${a} ${b}L${c} ${d}`;
}).join('');

const needle = (() => {
    const angle = Math.PI + 0.9 * Math.PI;
    const tip = [CX + 150 * Math.cos(angle), CY + 150 * Math.sin(angle)];
    const side = [
        Math.cos(angle + Math.PI / 2) * 8,
        Math.sin(angle + Math.PI / 2) * 8,
    ];

    return `M${(CX + side[0]).toFixed(1)} ${(CY + side[1]).toFixed(1)}L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${(CX - side[0]).toFixed(1)} ${(CY - side[1]).toFixed(1)}Z`;
})();

const LENGTH = 2 * Math.PI * 18;
const ring = computed(
    () =>
        `${((LENGTH * left.value) / props.seconds).toFixed(1)} ${LENGTH.toFixed(1)}`,
);

let timer: number | undefined;

onMounted(() => {
    timer = window.setInterval(() => {
        left.value = Math.max(0, left.value - 1);

        if (left.value === 0) {
            window.clearInterval(timer);
        }
    }, 1000);
});

onBeforeUnmount(() => window.clearInterval(timer));

function retry(): void {
    window.location.reload();
}
</script>

<template>
    <Head title="Too many requests" />

    <div
        aria-hidden="true"
        class="pointer-events-none absolute top-22.5 left-1/2 -z-10 h-150 w-225 max-w-full -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_45%,color-mix(in_oklab,var(--color-warning)_14%,transparent),transparent_70%)]"
    />

    <main
        class="relative flex flex-1 flex-col items-center px-6 pt-7.5 pb-10 text-center"
    >
        <div
            role="img"
            aria-label="A speed dial, past the limit"
            class="relative aspect-[420/250] w-full max-w-105"
        >
            <svg
                viewBox="0 0 420 250"
                aria-hidden="true"
                class="absolute inset-0 size-full overflow-visible"
            >
                <path
                    :d="arc(0, 1)"
                    fill="none"
                    class="stroke-border"
                    stroke-width="26"
                />
                <path
                    :d="arc(0, 0.55)"
                    fill="none"
                    class="stroke-primary/35"
                    stroke-width="26"
                />
                <path
                    :d="arc(0.55, 0.8)"
                    fill="none"
                    class="stroke-warning"
                    stroke-width="26"
                    opacity="0.75"
                />
                <path
                    :d="arc(0.8, 1)"
                    fill="none"
                    class="stroke-destructive"
                    stroke-width="26"
                />
                <path :d="ticks" class="stroke-background" stroke-width="3" />
                <path :d="needle" class="fill-foreground" />
                <circle cx="210" cy="220" r="16" class="fill-foreground" />
                <circle cx="210" cy="220" r="6" class="fill-background" />
            </svg>
            <span
                class="absolute -bottom-1 left-0 text-xs text-muted-foreground"
                >Calm</span
            >
            <span
                class="absolute -right-1.5 -bottom-1 text-xs font-medium text-destructive-ink"
                >Too fast</span
            >
        </div>

        <ErrorBadge tone="warning" class="mt-6.5"
            >429 · Too many requests</ErrorBadge
        >
        <h1
            class="mt-4.5 text-[2rem] font-semibold tracking-[-0.04em] sm:text-[2.625rem]"
        >
            That was a lot, very fast
        </h1>
        <p
            class="mt-3 max-w-125 text-base leading-relaxed text-muted-foreground"
        >
            We pause anyone who sends too many requests in a short time, so
            {{ page.props.name }} stays quick for everyone. Nothing is wrong
            with your account.
        </p>

        <div
            class="mt-6.5 flex items-center gap-4 rounded-2xl border border-border bg-card py-3 pr-3 pl-4.5"
        >
            <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
                <circle
                    cx="22"
                    cy="22"
                    r="18"
                    fill="none"
                    class="stroke-border"
                    stroke-width="4"
                />
                <circle
                    cx="22"
                    cy="22"
                    r="18"
                    fill="none"
                    class="stroke-primary transition-[stroke-dasharray] duration-1000 ease-linear"
                    stroke-width="4"
                    stroke-linecap="round"
                    :stroke-dasharray="ring"
                    transform="rotate(-90 22 22)"
                />
            </svg>
            <span
                class="flex flex-col gap-0.5 text-left"
                role="timer"
                aria-live="off"
            >
                <span class="text-[0.8125rem] text-muted-foreground">{{
                    left > 0 ? 'You can carry on in' : 'You can carry on'
                }}</span>
                <span
                    class="font-mono text-[1.375rem] font-medium tracking-[-0.02em]"
                    >{{ label }}</span
                >
            </span>
            <XButton
                :disabled="left > 0"
                :severity="left > 0 ? 'neutral' : 'primary'"
                class="ml-2.5"
                @click="retry"
                >Try again</XButton
            >
        </div>
    </main>
</template>
