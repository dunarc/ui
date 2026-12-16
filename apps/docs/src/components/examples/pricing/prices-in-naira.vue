<script setup lang="ts">
import { XPlanCards, type XPlan } from '@/components/x/pricing';

const plans: XPlan[] = [
    { id: 'basic', name: 'Basic', price: { month: 1500000 }, features: ['5 staff', 'Weekly reports'] },
    { id: 'plus', name: 'Plus', price: { month: 4500000 }, featured: true, features: ['25 staff', 'Daily reports', 'Phone support'] },
];
</script>

<template>
    <XPlanCards :plans="plans" period="month" currency="NGN" class="max-w-3xl" />
</template>
