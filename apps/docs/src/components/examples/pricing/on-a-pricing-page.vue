<script setup lang="ts">
import { ref } from 'vue';
import { XPlanCards, XPlanPeriod, type XBillingPeriod, type XPlan } from '@/components/x/pricing';

const plans: XPlan[] = [
    { id: 'solo', name: 'Solo', description: 'For one person.', price: { month: 900, year: 8400 }, href: '/register?plan=solo', features: ['One workspace', 'Email help'] },
    {
        id: 'team',
        name: 'Team',
        description: 'For a growing team.',
        price: { month: 1900, year: 18000 },
        perSeat: true,
        badge: 'Most popular',
        featured: true,
        href: '/register?plan=team',
        features: ['Unlimited workspaces', 'Roles and guests', 'Help within a day'],
    },
    { id: 'company', name: 'Company', description: 'For many teams.', priceText: 'Custom', summary: 'Priced for your size', action: 'Talk to us', href: '/contact', features: ['Single sign-on', 'A named person for help'] },
];

const period = ref<XBillingPeriod>('year');
</script>

<template>
    <div class="flex w-full max-w-5xl flex-col items-center gap-6">
        <XPlanPeriod v-model="period" :plans="plans" />
        <XPlanCards :plans="plans" :period="period" />
    </div>
</template>
