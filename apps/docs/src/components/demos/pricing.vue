<script setup lang="ts">
import { ref } from 'vue';
import { XNumberField } from '@/components/x/number-field';
import { XPlanCards, XPlanCompare, XPlanPeriod, type XBillingPeriod, type XPlan, type XPlanCompareGroup } from '@/components/x/pricing';

const plans: XPlan[] = [
    {
        id: 'starter',
        name: 'Starter',
        description: 'For trying Halcyon with a few people.',
        price: { month: 0, year: 0 },
        summary: 'Up to 3 members and 5 projects',
        featuresTitle: 'Includes',
        features: ['Up to 3 members', '5 projects', '2 GB for files', 'Comments and mentions'],
        unavailable: 'Remove 5 members first',
    },
    {
        id: 'pro',
        name: 'Pro',
        description: 'For teams who run all their work here.',
        price: { month: 2900, year: 28800 },
        perSeat: true,
        featuresTitle: 'Everything in Starter, plus',
        features: ['Unlimited members and projects', '15 GB for files, per seat', 'Milestones on every project', 'Import projects from a CSV file', 'Admins who can manage the team'],
    },
    {
        id: 'business',
        name: 'Business',
        description: 'For larger teams with more to keep track of.',
        price: { month: 5400, year: 52800 },
        perSeat: true,
        featuresTitle: 'Everything in Pro, plus',
        features: ['50 GB for files, per seat', 'Custom roles and guests', 'Activity history, kept forever', 'Pay by invoice', 'A named person for help'],
    },
];

const groups: XPlanCompareGroup[] = [
    {
        label: 'Usage',
        rows: [
            { label: 'Members', values: { starter: 'Up to 3', pro: 'Unlimited', business: 'Unlimited' } },
            { label: 'Projects', values: { starter: '5', pro: 'Unlimited', business: 'Unlimited' } },
            { label: 'File storage', values: { starter: '2 GB', pro: '15 GB a seat', business: '50 GB a seat' } },
        ],
    },
    {
        label: 'Projects',
        rows: [
            { label: 'Board and list views', values: { starter: true, pro: true, business: true } },
            { label: 'Comments and mentions', values: { starter: true, pro: true, business: true } },
            { label: 'Milestones', values: { starter: false, pro: true, business: true } },
            { label: 'Import from a CSV file', values: { starter: false, pro: true, business: true } },
        ],
    },
    {
        label: 'Team',
        rows: [
            { label: 'Roles', values: { starter: 'Owner, member', pro: 'Owner, admin, member', business: 'Custom roles' } },
            { label: 'Guests who can only look', values: { starter: false, pro: false, business: true } },
            { label: 'Activity history', values: { starter: '7 days', pro: '1 year', business: 'Forever' } },
        ],
    },
];

const period = ref<XBillingPeriod>('year');
const seats = ref<number | null>(10);
const busy = ref<string | null>(null);
const chosen = ref('');

function choose(plan: XPlan, when: XBillingPeriod): void {
    busy.value = plan.id;
    setTimeout(() => {
        busy.value = null;
        chosen.value = `Next comes checkout for ${plan.name}, paid ${when === 'year' ? 'yearly' : 'monthly'}.`;
    }, 900);
}
</script>

<template>
    <div class="flex w-full max-w-5xl flex-col gap-6">
        <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="flex flex-col gap-1">
                <h2 class="text-xl font-semibold tracking-tight">Plans for Halcyon Studio</h2>
                <p class="text-sm text-muted-foreground">You are on Pro, paid yearly. Change plans whenever you like.</p>
            </div>
            <XPlanPeriod v-model="period" :plans="plans" />
        </div>
        <XNumberField v-model="seats" label="Seats" hint="One for each member. You have 8 members today." :min="8" :max="99" class="max-w-56" />
        <XPlanCards :plans="plans" :period="period" :seats="seats ?? 8" :current="{ plan: 'pro', period: 'year' }" :busy="busy" @choose="choose" />
        <p v-if="chosen" role="status" class="text-sm text-muted-foreground">{{ chosen }}</p>
        <div class="flex flex-col gap-3">
            <h3 class="text-base font-semibold tracking-tight">Compare every feature</h3>
            <XPlanCompare :plans="plans" :groups="groups" highlight="pro" />
        </div>
    </div>
</template>
