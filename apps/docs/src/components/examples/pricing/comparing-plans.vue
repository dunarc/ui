<script setup lang="ts">
import { XPlanCompare, type XPlanCompareGroup } from '@/components/x/pricing';

const plans = [
    { id: 'starter', name: 'Starter' },
    { id: 'pro', name: 'Pro' },
];

const groups: XPlanCompareGroup[] = [
    {
        label: 'Projects',
        rows: [
            { label: 'Projects', values: { starter: '5', pro: 'Unlimited' } },
            { label: 'Milestones', values: { starter: false, pro: true } },
            { label: 'Import from a CSV file', hint: 'With a template to start from', values: { starter: false, pro: true } },
        ],
    },
];
</script>

<template>
    <XPlanCompare :plans="plans" :groups="groups" highlight="pro" class="max-w-xl" />
</template>
