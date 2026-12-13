<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard, type XWizardStep } from '@/components/x/wizard';

const step = ref('company');
const company = ref('');
const error = ref('');
const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'done', title: 'All set' },
];

function check(current: XWizardStep): boolean {
    error.value = current.value === 'company' && !company.value.trim() ? 'Enter your company name.' : '';

    return !error.value;
}
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" :before-next="check">
        <template #company><XInput v-model="company" label="Company name" :error="error" /></template>
        <template #done><p class="text-sm">{{ company }} is ready.</p></template>
    </XWizard>
</template>
