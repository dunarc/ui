<script setup lang="ts">
import { ref } from 'vue';
import { XCard } from '@/components/x/card';
import { XInput } from '@/components/x/input';
import { XWizard, type XWizardStep } from '@/components/x/wizard';

const step = ref('company');
const name = ref('');
const email = ref('');
const error = ref('');
const done = ref(false);

const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'team', title: 'Invite your team', description: 'You can skip this.' },
];

function check(current: XWizardStep): boolean {
    error.value = current.value === 'company' && !name.value ? 'Enter the company name.' : '';

    return !error.value;
}
</script>

<template>
    <XCard class="w-full max-w-md">
        <p v-if="done" role="status">{{ name }} is ready.</p>
        <XWizard v-else v-model="step" :steps="steps" :before-next="check" submit-label="Create account" @submit="done = true">
            <template #company><XInput v-model="name" label="Company name" :error="error" /></template>
            <template #team><XInput v-model="email" label="Email" type="email" /></template>
        </XWizard>
    </XCard>
</template>
