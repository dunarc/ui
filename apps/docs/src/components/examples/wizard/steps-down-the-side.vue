<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('company');
const company = ref('');
const email = ref('');
const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'team', title: 'Your team' },
    { value: 'plan', title: 'Plan' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-2xl" :steps="steps" orientation="vertical" submit-label="Create account">
        <template #company><XInput v-model="company" label="Company name" /></template>
        <template #team><XInput v-model="email" label="Email of a teammate" type="email" /></template>
        <template #plan><p class="text-sm">You start on the free plan, and can change it at any time.</p></template>
    </XWizard>
</template>
