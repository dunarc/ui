<script setup lang="ts">
import { Refresh } from '@dunarc/icons';
import { Head, usePage } from '@inertiajs/vue3';
import { onMounted, ref } from 'vue';
import ErrorBadge from '@/components/errors/ErrorBadge.vue';
import { XButton } from '@/components/x/button';
import { XDotGrid } from '@/components/x/dot-grid';
import { XKbd } from '@/components/x/kbd';
import { XLink } from '@/components/x/link';
import { login } from '@/routes';
import type { ErrorProps } from '@/types';

const props = defineProps<{
    /** How long a page can sit open, from SESSION_LIFETIME. */
    minutes: number;
}>();

const page = usePage<ErrorProps>();
const mac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad/.test(navigator.platform);

const hours = Math.floor(props.minutes / 60);
const badge = `${hours}:${String(props.minutes % 60).padStart(2, '0')}:00`;
const words = [
    'an hour',
    'two hours',
    'three hours',
    'four hours',
    'five hours',
    'six hours',
];
/** "two hours", "a minute" or "45 minutes". */
function spanOf(minutes: number): string {
    if (minutes % 60 === 0 && hours >= 1 && hours <= words.length) {
        return words[hours - 1]!;
    }

    return minutes === 1 ? 'a minute' : `${minutes} minutes`;
}

const span = spanOf(props.minutes);

/* The clock face: the red slice is the time the page sat open. */
const CX = 130;
const CY = 146;

function point(degrees: number, radius: number): [string, string] {
    const angle = ((degrees - 90) * Math.PI) / 180;

    return [
        (CX + radius * Math.cos(angle)).toFixed(1),
        (CY + radius * Math.sin(angle)).toFixed(1),
    ];
}

const [sx, sy] = point(0, 88);
const [ex, ey] = point(120, 88);
const slice = `M${CX} ${CY}L${sx} ${sy}A88 88 0 0 1 ${ex} ${ey}Z`;
const sliceEdge = `M${sx} ${sy}A88 88 0 0 1 ${ex} ${ey}`;
const ticks = Array.from({ length: 12 }, (_, index) => {
    const [x1, y1] = point(index * 30, 92);
    const [x2, y2] = point(index * 30, 100);

    return `M${x1} ${y1}L${x2} ${y2}`;
}).join('');

function reload(): void {
    window.location.reload();
}
</script>

<template>
    <Head title="Page expired" />

    <XDotGrid
        aria-hidden="true"
        :gap="22"
        fade="center"
        class="pointer-events-none absolute inset-0 -z-10"
    />

    <main
        class="relative flex flex-1 flex-col items-center px-6 pt-7.5 pb-10 text-center"
    >
        <div aria-hidden="true" class="relative size-50 sm:size-65">
            <svg
                viewBox="0 0 260 260"
                class="absolute inset-0 size-full overflow-visible"
            >
                <rect
                    x="112"
                    y="4"
                    width="36"
                    height="16"
                    rx="5"
                    class="fill-foreground"
                />
                <rect
                    x="124"
                    y="18"
                    width="12"
                    height="14"
                    class="fill-foreground"
                />
                <path
                    d="M206 46l14-14"
                    class="stroke-foreground"
                    stroke-width="10"
                    stroke-linecap="round"
                />
                <circle
                    cx="130"
                    cy="146"
                    r="108"
                    class="fill-card stroke-foreground"
                    stroke-width="10"
                />
                <path :d="slice" class="fill-destructive/18" />
                <path
                    :d="sliceEdge"
                    fill="none"
                    class="stroke-destructive"
                    stroke-width="4"
                    stroke-linecap="round"
                />
                <path
                    :d="ticks"
                    class="stroke-border-strong"
                    stroke-width="2"
                    stroke-linecap="round"
                />
                <path
                    d="M130 146V62"
                    class="stroke-foreground"
                    stroke-width="6"
                    stroke-linecap="round"
                />
                <path
                    d="M130 146l40 24"
                    class="stroke-destructive"
                    stroke-width="4"
                    stroke-linecap="round"
                />
                <circle cx="130" cy="146" r="9" class="fill-foreground" />
            </svg>
            <span
                class="absolute top-10 -right-10 grid h-7.5 rotate-8 place-items-center rounded-pill bg-destructive px-2.75 font-mono text-[0.8125rem] text-destructive-foreground max-sm:-right-4"
                >{{ badge }}</span
            >
        </div>

        <ErrorBadge tone="warning" class="mt-5.5"
            >419 · Page expired</ErrorBadge
        >
        <h1
            class="mt-4.5 text-[2rem] font-semibold tracking-[-0.04em] sm:text-[2.625rem]"
        >
            This page sat open too long
        </h1>
        <p
            class="mt-3 max-w-125 text-base leading-relaxed text-muted-foreground"
        >
            To keep your account safe, a form stops working after
            {{ span }} with nothing happening. Reload the page and send it
            again.
        </p>
        <div class="mt-7 flex flex-wrap justify-center gap-2.5">
            <XButton as-child severity="secondary">
                <XLink :href="page.props.email ? '/' : login().url">{{
                    page.props.email ? 'Go to Overview' : 'Sign in'
                }}</XLink>
            </XButton>
            <XButton @click="reload"
                ><Refresh class="size-4" />Reload the page</XButton
            >
        </div>
        <p
            class="mt-5.5 inline-flex items-center gap-2 text-[0.8125rem] text-muted-foreground max-sm:hidden"
        >
            <XKbd>{{ mac ? '⌘' : 'Ctrl' }}</XKbd><XKbd>R</XKbd>reloads too
        </p>
    </main>
</template>
