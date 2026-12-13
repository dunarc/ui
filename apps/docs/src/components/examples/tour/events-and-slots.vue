<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { target: '#plan-upgrade', title: 'Pro plan' },
    { id: 'thanks', title: 'Thank you' },
];

const { start } = useXTour();
</script>

<template>
    <XButton id="plan-upgrade" @click="start('plan')">Upgrade</XButton>
    <XTour id="plan" :steps="steps">
        <template #step="{ step }">
            <p class="text-[0.9375rem] font-semibold">{{ step.title }}</p>
            <ul class="mt-2 list-disc ps-5 text-muted-foreground">
                <li>Unlimited invoices</li>
                <li>Five team members</li>
            </ul>
        </template>
        <template #step-thanks>
            <p class="text-[0.9375rem] font-semibold">Thank you, Tunde</p>
            <p class="mt-1 text-muted-foreground">Your receipt is on its way to your email.</p>
        </template>
    </XTour>
</template>
