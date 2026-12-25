<script setup lang="ts">
import { Mail } from '@dunarc/icons';
import { Head, usePage } from '@inertiajs/vue3';
import { z } from 'zod';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import AuthNote from '@/components/auth/AuthNote.vue';
// @kit social
import SocialButtons from '@/components/auth/SocialButtons.vue';
// @end
import { XAlert } from '@/components/x/alert';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XKbd } from '@/components/x/kbd';
import { XLink } from '@/components/x/link';
import { XPassword } from '@/components/x/password';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

defineProps<{
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
}>();

const page = usePage();

const schema = z.object({
    email: z.email('Enter your email address.'),
    password: z.string().min(1, 'Enter your password.'),
    remember: z.boolean(),
});

const form = useXForm(schema, {
    email: '',
    password: '',
    remember: true,
});

const submit = () =>
    form.submit(store(), { onFinish: () => form.reset('password') });
</script>

<template>
    <Head title="Sign in" />

    <AuthHeading title="Welcome back">
        Sign in to your {{ page.props.name }} workspace.
    </AuthHeading>

    <XAlert v-if="status" tone="success" :title="status" />
    <XAlert
        v-if="page.props.flash.error"
        tone="danger"
        :title="page.props.flash.error"
    />

    <!-- @kit social -->
    <SocialButtons />

    <!-- @end -->
    <form class="flex flex-col gap-6" novalidate @submit.prevent="submit">
        <div class="flex flex-col gap-4">
            <XInput
                v-model="form.email"
                label="Email"
                type="email"
                autocomplete="email"
                :error="form.errors.email"
                autofocus
            >
                <template #leading><Mail /></template>
            </XInput>
            <XPassword v-model="form.password" :error="form.errors.password">
                <template v-if="canResetPassword" #label-aside>
                    <XLink
                        :href="request().url"
                        class="text-sm font-medium text-primary-ink hover:underline"
                    >
                        Forgot password?
                    </XLink>
                </template>
            </XPassword>
            <XCheckbox
                v-model="form.remember"
                label="Keep me signed in for 30 days"
            />
        </div>
        <XButton type="submit" block :loading="form.processing">
            Sign in
            <template #trailing><XKbd>↵</XKbd></template>
        </XButton>
    </form>

    <AuthNote v-if="canRegister">
        New to {{ page.props.name }}?
        <XLink
            :href="register().url"
            class="font-medium text-primary-ink hover:underline"
        >
            Create an account
        </XLink>
    </AuthNote>
</template>
