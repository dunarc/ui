<script setup lang="ts">
import { Link as LinkIcon, Shield } from '@dunarc/icons';
import { Head, usePage } from '@inertiajs/vue3';
import { z } from 'zod';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import ProviderIcon from '@/components/auth/ProviderIcon.vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XLink } from '@/components/x/link';
import { XPassword } from '@/components/x/password';
import { login } from '@/routes';
import { request } from '@/routes/password';
import { store } from '@/routes/social/connect';

/*
 * Someone signed in with a provider whose email already has an account here.
 * They prove it is theirs with its password once, and then either way signs them in.
 */
defineProps<{
    provider: { value: string; label: string };
    email: string;
    name: string | null;
    nickname: string | null;
    avatar: string | null;
}>();

const page = usePage();

const form = useXForm(
    z.object({ password: z.string().min(1, 'Enter your password.') }),
    { password: '' },
);

const submit = () =>
    form.submit(store(), { onFinish: () => form.reset('password') });
</script>

<template>
    <Head :title="`Connect ${provider.label}`" />

    <AuthHeading :title="`Connect ${provider.label} to your account`">
        <template #media>
            <span class="mb-3 flex items-center gap-2.5" aria-hidden="true">
                <span
                    class="grid size-13 place-items-center rounded-[0.9375rem] border border-border bg-card"
                >
                    <ProviderIcon :provider="provider.value" class="size-6" />
                </span>
                <span class="flex items-center gap-1 text-primary-ink">
                    <span class="size-1 rounded-full bg-border-strong" />
                    <span
                        class="grid size-7 place-items-center rounded-full border border-border bg-card"
                    >
                        <LinkIcon class="size-3.5" />
                    </span>
                    <span class="size-1 rounded-full bg-border-strong" />
                </span>
                <span
                    class="grid size-13 place-items-center rounded-[0.9375rem] bg-foreground text-xl font-semibold text-background"
                >
                    {{ page.props.name.charAt(0).toUpperCase() }}
                </span>
            </span>
        </template>
        You already have an account with
        <b class="font-medium text-foreground">{{ email }}</b>. Enter its
        password once to connect {{ provider.label }}. After that, either way
        signs you in.
    </AuthHeading>

    <div
        class="flex items-center gap-3 rounded-lg border border-border bg-muted px-3.5 py-3"
    >
        <XAvatar
            :name="name ?? email"
            :src="avatar"
            size="sm"
            colorful
            decorative
        />
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="truncate text-sm font-medium">{{
                name ?? email
            }}</span>
            <span
                v-if="nickname"
                class="truncate font-mono text-xs text-muted-foreground"
                >@{{ nickname }} on {{ provider.label }}</span
            >
        </span>
        <XLink
            :href="login().url"
            class="text-[0.8125rem] font-medium text-primary-ink hover:underline"
        >
            Not you?
        </XLink>
    </div>

    <form class="flex flex-col gap-6" novalidate @submit.prevent="submit">
        <XPassword
            v-model="form.password"
            :label="`Password for ${page.props.name}`"
            :error="form.errors.password"
            autofocus
        >
            <template #label-aside>
                <XLink
                    :href="request().url"
                    class="text-sm font-medium text-primary-ink hover:underline"
                >
                    Forgot password?
                </XLink>
            </template>
        </XPassword>
        <XButton type="submit" block :loading="form.processing">
            Connect and sign in
        </XButton>
    </form>

    <p class="flex items-start gap-2.5 text-[0.8125rem] text-muted-foreground">
        <Shield class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        We ask once, so nobody can reach your account with only your email
        address.
    </p>
</template>
