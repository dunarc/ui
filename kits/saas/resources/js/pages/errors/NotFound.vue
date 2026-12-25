<script setup lang="ts">
import { ChevronLeft } from '@dunarc/icons';
import { Head, usePage } from '@inertiajs/vue3';
import { ref } from 'vue';
import ErrorBadge from '@/components/errors/ErrorBadge.vue';
import { XButton } from '@/components/x/button';
import { XCommandPalette, XSearchTrigger } from '@/components/x/command';
import { XHorizonGrid } from '@/components/x/horizon-grid';
import { XLink } from '@/components/x/link';
import { XStarfield } from '@/components/x/starfield';
import { useAppCommands } from '@/composables/useAppCommands';
import { overview } from '@/routes';
import { show } from '@/routes/settings';
import type { ErrorProps } from '@/types';

const props = defineProps<{
    path: string;
    /** The closest address the app has, such as /overview for /overveiw. */
    suggestion: string | null;
}>();

const page = usePage<ErrorProps>();
const { commands, run } = useAppCommands();
const searching = ref(false);

const report = page.props.links.support
    ? `mailto:${page.props.links.support}?subject=${encodeURIComponent('A broken link')}&body=${encodeURIComponent(`This address did not open: ${props.path}`)}`
    : null;

function goBack(): void {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.assign('/');
    }
}
</script>

<template>
    <Head title="Page not found" />

    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
        <XStarfield fade="top" :opacity="0.5" class="h-[34rem]" />
        <div
            class="absolute top-28 left-1/2 h-[32.5rem] w-[56rem] max-w-full -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_50%,color-mix(in_oklab,var(--color-primary)_22%,transparent),transparent_70%)] blur-[10px]"
        />
        <div class="absolute inset-x-0 bottom-0 h-72 sm:h-[28.75rem]">
            <XHorizonGrid :size="64" fade="bottom" />
        </div>
    </div>

    <main
        class="relative flex flex-1 flex-col items-center px-6 pt-8 pb-6 text-center sm:pt-9"
    >
        <div aria-hidden="true" class="flex items-center gap-0.5 sm:gap-2">
            <span class="x-error-digit">4</span>
            <span class="relative mx-1 size-23 sm:mx-1.5 sm:size-47.5">
                <span
                    class="absolute inset-0 -rotate-18 rounded-full border-[1.5px] border-dashed border-border-strong"
                />
                <span
                    class="absolute inset-6.5 rounded-full border border-border max-sm:hidden"
                />
                <span
                    class="absolute inset-5.5 rounded-full bg-[radial-gradient(circle_at_32%_30%,color-mix(in_oklab,var(--color-primary)_35%,white),var(--color-primary)_55%,color-mix(in_oklab,var(--color-primary)_60%,black))] shadow-[0_0_60px_-6px_color-mix(in_oklab,var(--color-primary)_70%,transparent),inset_-10px_-12px_24px_rgb(0_0_0/0.25)] sm:inset-13"
                />
                <span
                    class="absolute top-1/2 left-1/2 -mt-5 -ml-18.75 h-10 w-37.5 -rotate-18 rounded-full border-2 border-primary/45 [mask-image:linear-gradient(180deg,transparent_45%,#000_46%)] max-sm:hidden"
                />
                <span
                    class="absolute top-4 right-0.5 size-2.5 rounded-full bg-card shadow-[inset_0_0_0_3px_var(--color-foreground),0_0_0_3px_var(--color-background)] sm:top-9.5 sm:right-1 sm:size-4 sm:shadow-[inset_0_0_0_4px_var(--color-foreground),0_0_0_4px_var(--color-background)]"
                />
            </span>
            <span class="x-error-digit">4</span>
        </div>

        <ErrorBadge class="mt-4.5 max-sm:hidden">404 · {{ path }}</ErrorBadge>
        <h1
            class="mt-7 text-[1.75rem] font-semibold tracking-[-0.035em] sm:mt-4.5 sm:text-[2.5rem] sm:tracking-[-0.04em]"
        >
            This page drifted off
        </h1>
        <p
            class="mt-2.5 max-w-120 text-[0.9375rem] leading-relaxed text-muted-foreground sm:mt-3 sm:text-base"
        >
            The link might be old, or the page moved.
            <template v-if="suggestion">
                Did you mean
                <XLink :href="suggestion" underline class="text-primary-ink">{{
                    suggestion
                }}</XLink
                >?
            </template>
            <template v-else>Nothing you did.</template>
        </p>

        <template v-if="page.props.email">
            <XSearchTrigger
                :label="`Search ${page.props.name}`"
                class="mt-6.5 h-12.5 w-full max-w-120 rounded-[0.875rem] text-[0.9375rem] sm:mt-7"
                @click="searching = true"
            />
            <XCommandPalette
                v-model:open="searching"
                :items="commands"
                placeholder="Search or jump to…"
                @select="run"
            />
        </template>

        <div
            class="mt-auto flex w-full flex-col-reverse gap-2.5 pt-8 sm:mt-4.5 sm:w-auto sm:flex-row sm:pt-0"
        >
            <XButton severity="secondary" class="max-sm:h-13" @click="goBack">
                <ChevronLeft class="size-4 max-sm:hidden" />Go back
            </XButton>
            <XButton as-child class="max-sm:h-13">
                <XLink href="/">Take me home</XLink>
            </XButton>
        </div>
    </main>

    <footer
        class="relative flex justify-center gap-5.5 pb-7.5 text-[0.8125rem] text-muted-foreground max-sm:hidden"
    >
        <XLink
            v-if="page.props.email"
            :href="overview().url"
            class="hover:text-foreground"
            >Overview</XLink
        >
        <XLink
            v-if="page.props.email"
            :href="show({ section: 'profile' }).url"
            class="hover:text-foreground"
            >Settings</XLink
        >
        <a v-if="report" :href="report" class="hover:text-foreground"
            >Report a broken link</a
        >
    </footer>
</template>

<style scoped>
.x-error-digit {
    font-size: 6.5rem;
    font-weight: 600;
    letter-spacing: -0.08em;
    line-height: 1;
    background: linear-gradient(
        180deg,
        var(--color-foreground) 30%,
        color-mix(in oklab, var(--color-foreground) 10%, transparent)
    );
    background-clip: text;
    color: transparent;
}

@media (min-width: 40rem) {
    .x-error-digit {
        font-size: 14.375rem;
    }
}
</style>
