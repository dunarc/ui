<script setup lang="ts">
import { ref } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XSelect } from '@/components/x/select';

const schema = z.object({
    name: z.string().trim().min(1, 'Enter a name.'),
    email: z.email('Enter a valid email address.'),
    plan: z.string('Choose a plan.'),
});

const form = useXForm(schema, { name: '', email: '', plan: null as string | null });
const saved = ref('');

const plans = [
    { value: 'basic', label: 'Basic' },
    { value: 'pro', label: 'Pro' },
];

// In an Inertia project this is form.post('/customers').
const save = () =>
    form.submit(async (values) => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        saved.value = values.name;
        form.reset();
    });
</script>

<template>
    <XCard class="w-full max-w-md" title="Add customer" title-as="h3">
        <form class="flex flex-col gap-5" novalidate @submit.prevent="save">
            <XInput v-model="form.name" label="Name" :error="form.errors.name" required />
            <XInput v-model="form.email" label="Email" type="email" :error="form.errors.email" required />
            <XSelect v-model="form.plan" label="Plan" :options="plans" :error="form.errors.plan" required />
            <XButton type="submit" :loading="form.processing">Save</XButton>
            <p v-if="saved" role="status" class="text-sm text-success-ink">{{ saved }} was added.</p>
        </form>
    </XCard>
</template>
