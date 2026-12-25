<script setup lang="ts">
import { ArrowLeft, Check } from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import { watch } from 'vue';
// @kit admin
import ImpersonationBar from '@/components/admin/ImpersonationBar.vue';
// @end
import AppBrand from '@/components/AppBrand.vue';
// @kit !billing:stripe
import PaymentOverlay from '@/components/billing/PaymentOverlay.vue';
// @end
import { XLink } from '@/components/x/link';
import { useXToast, XToaster } from '@/components/x/toast';
import { overview } from '@/routes';
import { plans } from '@/routes/billing';

/*
 * Checkout and Payment done, without the side menu, so nothing pulls away from paying. Checkout shows the steps
 * with `step` and a link back to the plans.
 */
withDefaults(
    defineProps<{
        /** 1 Plan, 2 Details, 3 Pay. Leave it out for no steps. */
        step?: number;
    }>(),
    { step: undefined },
);

const page = usePage();
const toast = useXToast();

const steps = ['Plan', 'Details', 'Pay'];

// A problem sent with a redirect, such as a card the bank refused, shows as a toast.
watch(
    () => page.props.flash,
    (flash) => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);
    },
    { immediate: true },
);
</script>

<template>
    <div class="flex min-h-svh flex-col bg-background text-foreground">
        <!-- @kit admin -->
        <ImpersonationBar
            v-if="page.props.impersonating"
            :impersonating="page.props.impersonating"
            class="sticky top-0 z-40"
        />
        <!-- @end -->
        <header
            class="flex h-17 shrink-0 items-center gap-4 border-b border-border bg-card px-5 sm:px-10"
        >
            <AppBrand :href="overview().url" />
            <template v-if="step">
                <span class="h-5.5 w-px bg-border max-sm:hidden" />
                <span class="text-sm text-muted-foreground max-sm:hidden"
                    >Checkout</span
                >
                <ol
                    aria-label="Steps"
                    class="mx-auto hidden items-center gap-2.5 text-[0.8125rem] md:flex"
                >
                    <template v-for="(name, index) in steps" :key="name">
                        <li
                            v-if="index > 0"
                            aria-hidden="true"
                            class="h-px w-7 bg-border"
                        />
                        <li
                            :aria-current="
                                index + 1 === step ? 'step' : undefined
                            "
                            :class="[
                                'flex items-center gap-2',
                                index + 1 === step && 'font-medium',
                                index + 1 > step && 'text-muted-foreground',
                            ]"
                        >
                            <span
                                v-if="index + 1 < step"
                                class="grid size-5.5 place-items-center rounded-full bg-success-ink/10 text-success-ink"
                            >
                                <Check class="size-3.5" aria-hidden="true" />
                            </span>
                            <span
                                v-else
                                :class="[
                                    'grid size-5.5 place-items-center rounded-full text-[0.6875rem] tabular-nums',
                                    index + 1 === step
                                        ? 'bg-primary text-primary-foreground'
                                        : 'border border-border',
                                ]"
                                >{{ index + 1 }}</span
                            >
                            {{ name }}
                        </li>
                    </template>
                </ol>
                <XLink
                    :href="plans().url"
                    class="ms-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground md:ms-0"
                >
                    <ArrowLeft class="size-4" aria-hidden="true" />
                    Back to plans
                </XLink>
            </template>
        </header>

        <main class="relative isolate flex flex-1 flex-col">
            <slot />
        </main>
    </div>
    <!-- @kit !billing:stripe -->
    <PaymentOverlay />
    <!-- @end -->
    <XToaster />
</template>
