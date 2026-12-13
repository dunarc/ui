<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard, type XWizardStep } from '@/components/x/wizard';

const step = ref('plan');
const loading = ref(false);
const form = reactive({ name: 'Kola Foods Ltd', email: 'ada@example.com', plan: 'Business' });
const errors = ref<Record<string, string>>({});

/** The step that holds each field. */
const stepOf: Record<string, string> = { name: 'company', email: 'team', plan: 'plan' };

const steps = computed(() =>
    [
        { value: 'company', title: 'Your company' },
        { value: 'team', title: 'Your team' },
        { value: 'plan', title: 'Plan' },
    ].map((item) => ({ ...item, invalid: Object.keys(errors.value).some((field) => stepOf[field.split('.')[0]!] === item.value) })),
);

function showErrors(found: Record<string, string>): void {
    errors.value = found;
    step.value = steps.value.find((item) => item.invalid)?.value ?? step.value;
}

/** Moving on clears the errors of the step that was fixed. */
function clear(current: XWizardStep): void {
    errors.value = Object.fromEntries(Object.entries(errors.value).filter(([field]) => stepOf[field.split('.')[0]!] !== current.value));
}

// Stands in for the request to Laravel, which answers with this error.
function submit(): void {
    loading.value = true;
    setTimeout(() => {
        loading.value = false;
        showErrors({ name: 'A company with this name already has an account.' });
    }, 800);
}
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" :before-next="clear" :loading="loading" submit-label="Create account" @submit="submit">
        <template #company><XInput v-model="form.name" label="Company name" :error="errors.name" /></template>
        <template #team><XInput v-model="form.email" label="Email of a teammate" type="email" :error="errors.email" /></template>
        <template #plan><XInput v-model="form.plan" label="Plan" :error="errors.plan" /></template>
    </XWizard>
</template>
