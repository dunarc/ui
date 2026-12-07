<script setup lang="ts">
import { ref } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { isPhoneValid, XPhoneInput } from '@/components/x/phone-input';
import { XSelect } from '@/components/x/select';

const plans = [
    { value: 'starter', label: 'Starter' },
    { value: 'team', label: 'Team' },
    { value: 'company', label: 'Company' },
];

const form = useXForm(
    z.object({
        email: z.email('Enter a valid email address.'),
        phone: z.string().min(1, 'Enter a phone number.').refine(isPhoneValid, 'Enter a valid phone number.'),
        plan: z.string('Choose a plan.'),
        terms: z.literal(true, 'Accept the terms.'),
    }),
    { email: 'ada@example', phone: '', plan: null as string | null, terms: true as boolean },
);
const passed = ref(false);

// Shows the mistakes from the start. They normally wait until the form is sent.
form.setError({ email: 'Enter a valid email address.', phone: 'Enter a phone number.', plan: 'Choose a plan.' });

async function send(): Promise<void> {
    passed.value = false;
    await form.submit(() => new Promise((resolve) => setTimeout(resolve, 900)));
    passed.value = !form.hasErrors;
}
</script>

<template>
    <form class="flex flex-1 flex-col gap-5" novalidate @submit.prevent="send">
        <XInput v-model="form.email" label="Email" type="email" autocomplete="off" :error="form.errors.email" />
        <XPhoneInput v-model="form.phone" label="Phone" :error="form.errors.phone" />
        <XSelect v-model="form.plan" label="Plan" placeholder="Choose a plan" :options="plans" :error="form.errors.plan" />
        <XCheckbox v-model="form.terms" label="I accept the terms" :error="form.errors.terms" />
        <XButton type="submit" block :loading="form.processing">Create account</XButton>
        <p role="status" class="min-h-5 text-center text-sm text-success-ink">{{ passed ? 'Every check passed. Nothing was sent.' : '' }}</p>
    </form>
</template>
