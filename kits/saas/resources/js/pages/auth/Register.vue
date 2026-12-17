<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { z } from 'zod';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import AuthNote from '@/components/auth/AuthNote.vue';
// @kit social
import SocialButtons from '@/components/auth/SocialButtons.vue';
// @end
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XLink } from '@/components/x/link';
import { XPassword, type XPasswordRules } from '@/components/x/password';
import { login } from '@/routes';
import { store } from '@/routes/register';

defineProps<{ passwordRules: XPasswordRules }>();

const schema = z.object({
    name: z.string().trim().min(1, 'Enter your name.'),
    email: z.email('Enter your email address.'),
    password: z.string().min(1, 'Choose a password.'),
});

const form = useXForm(schema, { name: '', email: '', password: '' });

const submit = () =>
    form.submit(store(), { onFinish: () => form.reset('password') });
</script>

<template>
    <Head title="Create your account" />

    <AuthHeading title="Create your account">
        It takes a minute, and no card is needed.
    </AuthHeading>

    <!-- @kit social -->
    <SocialButtons />

    <!-- @end -->
    <form class="flex flex-col gap-6" novalidate @submit.prevent="submit">
        <div class="flex flex-col gap-4">
            <XInput
                v-model="form.name"
                label="Full name"
                autocomplete="name"
                :error="form.errors.name"
                autofocus
            />
            <XInput
                v-model="form.email"
                label="Work email"
                type="email"
                autocomplete="email"
                :error="form.errors.email"
            />
            <XPassword
                v-model="form.password"
                :rules="passwordRules"
                strength
                :error="form.errors.password"
            />
        </div>
        <XButton type="submit" block :loading="form.processing">
            Create account
        </XButton>
    </form>

    <AuthNote>
        Already have an account?
        <XLink
            :href="login().url"
            class="font-medium text-primary-ink hover:underline"
        >
            Sign in
        </XLink>
    </AuthNote>
</template>
