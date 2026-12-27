<script setup lang="ts">
import { ref } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XBorderBeam } from '@/components/x/border-beam';
import { XSelectButton } from '@/components/x/select-button';
import SiteGlow from '../site/SiteGlow.vue';
import LicenceFan from './LicenceFan.vue';
import PlanFeatures from './PlanFeatures.vue';
import { proChoices, proFeatures, proPrices, type ProPlan } from './plans';
import ReadyForm from './ReadyForm.vue';

const plan = ref<ProPlan>('developer');
</script>

<template>
    <XBorderBeam as="article" radius="1.5rem" color="var(--glow)" :size="220" :duration="9" :width="1.5" class="grid min-w-0 overflow-hidden rounded-3xl border border-border bg-card md:min-h-160 md:grid-cols-2">
        <div class="flex min-w-0 flex-col p-9 max-md:px-5.5 max-md:py-6.5">
            <div class="flex flex-wrap items-center gap-3">
                <h2 class="text-2xl font-semibold tracking-[-0.03em]">DunarcUI Pro</h2>
                <XBadge variant="outline" class="h-6.5 gap-1.75 border-border-strong px-2.75 text-foreground"><span class="size-1.75 animate-pulse rounded-full bg-(--glow)" aria-hidden="true" />In development</XBadge>
            </div>
            <XSelectButton v-model="plan" :options="proChoices" aria-label="Who the licence is for" block class="mt-6.5" />
            <p aria-live="polite" class="mt-6.5 flex items-start text-[4.75rem] leading-[0.95] font-semibold tracking-[-0.06em] tabular-nums">
                <span class="mt-1 me-1 text-3xl leading-none tracking-[-0.03em]">$</span>{{ proPrices[plan] }}
            </p>
            <p class="mt-3.5 text-[0.9375rem] text-muted-foreground">Planned price. Pay once, plus any sales tax.</p>
            <ReadyForm :plan="plan" class="mt-6" />
            <PlanFeatures :features="proFeatures[plan]" />
        </div>
        <div class="relative isolate grid place-items-center overflow-hidden border-border bg-muted/60 max-md:-order-1 max-md:h-107.5 max-md:border-b md:border-s dark:bg-(--stage)" aria-hidden="true">
            <SiteGlow class="inset-0" still :blur="38" :bands="[{ left: 4, width: 44, opacity: 0.5 }, { left: 52, width: 44, opacity: 0.5 }]" />
            <!-- Thin lines at the same angle as the light. -->
            <div class="absolute inset-0 -z-10 bg-[repeating-linear-gradient(117deg,var(--border)_0_1px,transparent_1px_26px)] opacity-50" />
            <LicenceFan :open="plan === 'team'" />
        </div>
    </XBorderBeam>
</template>
