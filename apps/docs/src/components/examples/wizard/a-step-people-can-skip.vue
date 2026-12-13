<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('team');
const email = ref('');
const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'team', title: 'Invite your team', description: 'You can do this later.', optional: true },
    { value: 'plan', title: 'Plan' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" submit-label="Create account" @skip="email = ''">
        <template #company><p class="text-sm">Kola Foods Ltd</p></template>
        <template #team><XInput v-model="email" label="Email of a teammate" type="email" /></template>
        <template #plan><p class="text-sm">You start on the free plan, and can change it at any time.</p></template>
    </XWizard>
</template>
