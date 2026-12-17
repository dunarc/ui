<script setup lang="ts">
import { Check, Copy, Refresh } from '@dunarc/icons';
import { Head, usePage } from '@inertiajs/vue3';
import { onMounted, ref } from 'vue';
import ErrorBadge from '@/components/errors/ErrorBadge.vue';
import { XButton } from '@/components/x/button';
import { XFlickerGrid } from '@/components/x/flicker-grid';
import { XLineGrid } from '@/components/x/line-grid';
import { XLink } from '@/components/x/link';
import type { ErrorProps } from '@/types';

const props = defineProps<{
    /** Written to the log with the error, so a message from someone can be matched to it. */
    reference: string;
    /** When it happened. */
    at: string;
}>();

const page = usePage<ErrorProps>();
const copied = ref(false);
const time = new Date(props.at).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
});

function reload(): void {
    window.location.reload();
}

async function copy(): Promise<void> {
    await navigator.clipboard.writeText(props.reference);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
}
</script>

<template>
    <Head title="Something broke" />

    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
        <XLineGrid
            :size="24"
            fade="center"
            :opacity="0.7"
            class="absolute inset-0"
        />
        <XFlickerGrid
            :size="23"
            :gap="1"
            :chance="0.05"
            :opacity="0.3"
            fade="center"
            class="absolute inset-0 text-border-strong"
        />
        <XFlickerGrid
            :size="23"
            :gap="1"
            :chance="0.03"
            :opacity="0.14"
            fade="center"
            class="absolute inset-0 text-destructive"
        />
        <div
            class="absolute top-15 left-1/2 h-[35rem] w-[62.5rem] max-w-full -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_45%,color-mix(in_oklab,var(--color-destructive)_16%,transparent),transparent_70%)]"
        />
    </div>

    <main
        class="relative flex flex-1 flex-col items-center px-6 pt-6 pb-10 text-center"
    >
        <div aria-hidden="true" class="relative h-32 w-80 sm:h-52.5 sm:w-140">
            <span
                class="x-glitch text-destructive opacity-85 [clip-path:polygon(0_18%,100%_18%,100%_34%,0_34%,0_62%,100%_62%,100%_70%,0_70%)] [transform:translate(-6px,2px)]"
                >500</span
            >
            <span
                class="x-glitch text-primary opacity-85 [clip-path:polygon(0_40%,100%_40%,100%_52%,0_52%,0_78%,100%_78%,100%_86%,0_86%)] [transform:translate(7px,-2px)]"
                >500</span
            >
            <span
                class="x-glitch text-foreground [clip-path:polygon(0_0,100%_0,100%_18%,0_18%,0_34%,100%_34%,100%_40%,0_40%,0_52%,100%_52%,100%_62%,0_62%,0_70%,100%_70%,100%_78%,0_78%,0_86%,100%_86%,100%_100%,0_100%)]"
                >500</span
            >
            <span
                class="absolute -inset-x-5 top-[37%] h-0.5 bg-linear-to-r from-transparent via-destructive to-transparent opacity-70"
            />
        </div>

        <ErrorBadge tone="destructive" class="mt-4"
            >500 · Server error</ErrorBadge
        >
        <h1
            class="mt-4.5 text-[2rem] font-semibold tracking-[-0.04em] sm:text-[2.625rem]"
        >
            Something broke on our side
        </h1>
        <p
            class="mt-3 max-w-125 text-base leading-relaxed text-muted-foreground"
        >
            It is not you. The error was logged the moment it happened, with the
            reference below.
        </p>

        <div
            class="mt-7 flex w-full max-w-140 flex-col overflow-hidden rounded-[1.125rem] border border-border bg-card text-left"
        >
            <div
                class="flex items-center gap-3 border-b border-border py-3.5 pr-4 pl-4.5"
            >
                <span class="flex flex-1 flex-col gap-0.75">
                    <span class="text-xs text-muted-foreground"
                        >Reference, if you write to us</span
                    >
                    <span
                        class="font-mono text-[0.9375rem] tracking-[0.04em]"
                        >{{ reference }}</span
                    >
                </span>
                <XButton
                    severity="secondary"
                    scheme="outline"
                    size="sm"
                    @click="copy"
                >
                    <component :is="copied ? Check : Copy" class="size-3.5" />{{
                        copied ? 'Copied' : 'Copy'
                    }}
                </XButton>
            </div>
            <ol
                aria-label="What happened"
                class="grid grid-cols-2 gap-3 px-4.5 py-3.5"
            >
                <li class="flex flex-col gap-1.5">
                    <span
                        class="flex items-center gap-2 text-[0.8125rem] font-medium"
                        ><Check class="size-3.5 text-success" />Error
                        caught</span
                    >
                    <span
                        class="pl-5.5 font-mono text-xs text-muted-foreground"
                        >{{ time }}</span
                    >
                </li>
                <li class="flex flex-col gap-1.5">
                    <span
                        class="flex items-center gap-2 text-[0.8125rem] font-medium"
                        ><Check class="size-3.5 text-success" />Logged with the
                        reference</span
                    >
                    <span
                        class="pl-5.5 font-mono text-xs text-muted-foreground"
                        >{{ time }}</span
                    >
                </li>
            </ol>
        </div>

        <div class="mt-5.5 flex flex-wrap justify-center gap-2.5">
            <XButton v-if="page.props.email" as-child severity="secondary">
                <XLink href="/">Go to Overview</XLink>
            </XButton>
            <XButton
                v-else-if="page.props.links.support"
                as-child
                severity="secondary"
            >
                <a
                    :href="`mailto:${page.props.links.support}?subject=${encodeURIComponent(reference)}`"
                    >Write to us</a
                >
            </XButton>
            <XButton @click="reload"
                ><Refresh class="size-4" />Try again</XButton
            >
        </div>
    </main>
</template>

<style scoped>
.x-glitch {
    position: absolute;
    inset: 0;
    font-family: var(--font-mono);
    font-size: 8rem;
    font-weight: 500;
    letter-spacing: -0.07em;
    line-height: 1;
}

@media (min-width: 40rem) {
    .x-glitch {
        font-size: 13.125rem;
    }
}
</style>
