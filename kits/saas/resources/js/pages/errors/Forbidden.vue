<script setup lang="ts">
import { ChevronLeft, Lock } from '@dunarc/icons';
import { Head, router, usePage } from '@inertiajs/vue3';
import ErrorBadge from '@/components/errors/ErrorBadge.vue';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
import { XStripes } from '@/components/x/stripes';
import { login, logout } from '@/routes';
import type { ErrorProps } from '@/types';

defineProps<{
    /** A reason given with abort(403, '…') or by a policy. */
    message: string | null;
}>();

const page = usePage<ErrorProps>();
const initials = page.props.name.slice(0, 2).toUpperCase();

function goBack(): void {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.assign('/');
    }
}

function useAnotherAccount(): void {
    router.post(
        logout().url,
        {},
        { onSuccess: () => router.visit(login().url) },
    );
}
</script>

<template>
    <Head title="No access" />

    <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(42%_55%_at_30%_52%,#000,transparent_75%)] max-lg:[mask-image:radial-gradient(70%_45%_at_50%_30%,#000,transparent_75%)]"
    >
        <XStripes :gap="15" :opacity="0.7" />
    </div>

    <main
        class="relative grid flex-1 items-center gap-10 px-6 pb-10 sm:px-10 lg:grid-cols-2 lg:px-30"
    >
        <div
            aria-hidden="true"
            class="relative mx-auto h-80 w-full max-w-100 sm:h-[32.5rem] sm:max-w-[30rem]"
        >
            <div
                class="absolute top-[4.375rem] left-[4.375rem] h-62.5 w-95 -rotate-8 rounded-[1.375rem] border border-border bg-card opacity-55 max-sm:hidden"
            />
            <div
                class="absolute top-20 left-20 h-62.5 w-95 rotate-5 rounded-[1.375rem] border border-border bg-card opacity-80 max-sm:hidden"
            />
            <div
                class="absolute top-6 left-0 flex w-full flex-col gap-4 overflow-hidden rounded-[1.375rem] border border-border-strong bg-card p-5.5 sm:top-22.5 sm:left-[4.375rem] sm:w-100"
            >
                <div class="flex items-center gap-3">
                    <span
                        class="grid size-10.5 place-items-center rounded-xl bg-primary/15 text-sm font-semibold text-primary-ink"
                        >{{ initials }}</span
                    >
                    <span class="flex min-w-0 flex-col gap-1">
                        <span class="text-base font-semibold"
                            >Private page</span
                        >
                        <span
                            class="truncate font-mono text-xs text-muted-foreground"
                            >{{ page.props.name }}</span
                        >
                    </span>
                </div>
                <div class="flex flex-col gap-2.25 blur-[5px]">
                    <span class="h-2.5 w-[92%] rounded bg-border-strong" />
                    <span class="h-2.5 w-[78%] rounded bg-border-strong" />
                    <span class="h-2.5 w-[85%] rounded bg-border-strong" />
                    <span class="mt-2 flex gap-2">
                        <span
                            class="h-13.5 flex-1 rounded-[0.625rem] bg-muted"
                        />
                        <span
                            class="h-13.5 flex-1 rounded-[0.625rem] bg-muted"
                        />
                        <span
                            class="h-13.5 flex-1 rounded-[0.625rem] bg-muted"
                        />
                    </span>
                </div>
                <div class="flex items-center gap-2">
                    <span class="flex">
                        <span
                            class="size-6.5 rounded-full bg-[#D7E3F4] ring-2 ring-card"
                        />
                        <span
                            class="-ml-1.75 size-6.5 rounded-full bg-[#E8D9C9] ring-2 ring-card"
                        />
                        <span
                            class="-ml-1.75 size-6.5 rounded-full bg-[#D5EDE2] ring-2 ring-card"
                        />
                    </span>
                    <span class="h-2 w-22.5 rounded bg-muted blur-[2px]" />
                </div>
            </div>
            <div
                class="absolute top-24 left-1/2 grid size-20 -translate-x-1/2 place-items-center rounded-[1.5rem] bg-foreground text-background shadow-[0_20px_40px_-12px_rgb(0_0_0/0.45),0_0_0_8px_color-mix(in_oklab,var(--color-background)_70%,transparent)] sm:top-[10.375rem] sm:left-56 sm:size-23 sm:translate-x-0 sm:rounded-[1.75rem]"
            >
                <Lock class="size-9 sm:size-10" />
            </div>
            <span
                class="absolute bottom-0 left-0 font-mono text-[5rem] font-medium tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_var(--color-border-strong)] sm:top-[24.375rem] sm:bottom-auto sm:left-[4.375rem] sm:text-[7.5rem]"
                >403</span
            >
        </div>

        <div class="flex max-w-130 flex-col gap-5.5">
            <ErrorBadge tone="warning" class="self-start"
                >403 · No access</ErrorBadge
            >
            <h1
                class="text-[2rem] leading-[1.08] font-semibold tracking-[-0.04em] sm:text-[2.625rem]"
            >
                You do not have access to this page
            </h1>
            <p class="text-base leading-relaxed text-muted-foreground">
                <template v-if="message">{{ message }}</template>
                <template v-else-if="page.props.email">
                    You are signed in as
                    <b class="font-medium text-foreground">{{
                        page.props.email
                    }}</b
                    >, who cannot open it. If someone sent you the link, ask
                    them to give you access.
                </template>
                <template v-else
                    >Sign in with an account that can open it.</template
                >
            </p>
            <div class="flex flex-wrap items-center gap-4.5 text-sm">
                <XButton
                    severity="secondary"
                    scheme="link"
                    class="text-muted-foreground"
                    @click="goBack"
                >
                    <ChevronLeft class="size-4" />Go back
                </XButton>
                <XButton
                    v-if="page.props.email"
                    severity="secondary"
                    scheme="link"
                    class="text-muted-foreground"
                    @click="useAnotherAccount"
                >
                    Use another account
                </XButton>
                <XButton v-else as-child>
                    <XLink :href="login().url">Sign in</XLink>
                </XButton>
            </div>
        </div>
    </main>
</template>
