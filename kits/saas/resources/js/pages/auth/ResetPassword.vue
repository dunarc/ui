<script setup lang="ts">
import { LockKeyholeOpen } from '@dunarc/icons';
import { Head } from '@inertiajs/vue3';
import { z } from 'zod';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import { XAlert } from '@/components/x/alert';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XPassword, type XPasswordRules } from '@/components/x/password';
import { update } from '@/routes/password';

const props = defineProps<{
    email: string;
    token: string;
    passwordRules: XPasswordRules;
}>();

const schema = z
    .object({
        token: z.string(),
        email: z.email(),
        password: z.string().min(1, 'Choose a password.'),
        password_confirmation: z.string(),
    })
    .refine((data) => data.password === data.password_confirmation, {
        path: ['password_confirmation'],
        message: 'The passwords do not match.',
    });

const form = useXForm(schema, {
    token: props.token,
    email: props.email,
    password: '',
    password_confirmation: '',
});

const submit = () =>
    form.submit(update(), {
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
</script>

<template>
    <Head title="Set a new password" />

    <AuthHeading title="Set a new password" :icon="LockKeyholeOpen">
        For <b class="font-medium text-foreground">{{ email }}</b>. You can sign
        in with it straight after.
    </AuthHeading>

    <!-- The link carries the email, so a problem with it shows here rather than on a field. -->
    <XAlert v-if="form.errors.email" tone="danger" :title="form.errors.email" />

    <form class="flex flex-col gap-6" novalidate @submit.prevent="submit">
        <div class="flex flex-col gap-4">
            <XPassword
                v-model="form.password"
                label="New password"
                :rules="passwordRules"
                strength
                :error="form.errors.password"
                autofocus
            />
            <XPassword
                v-model="form.password_confirmation"
                label="Confirm new password"
                :match="form.password"
                :error="form.errors.password_confirmation"
            />
        </div>
        <XButton type="submit" block :loading="form.processing">
            Save password
        </XButton>
    </form>
</template>
