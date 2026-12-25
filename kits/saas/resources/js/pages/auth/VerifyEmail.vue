<script setup lang="ts">
import { MailCheck } from '@dunarc/icons';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import AuthNote from '@/components/auth/AuthNote.vue';
import { XAlert } from '@/components/x/alert';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

defineProps<{ status?: string }>();

const page = usePage();
const form = useForm({});
</script>

<template>
    <Head title="Verify your email" />

    <AuthHeading title="Verify your email" :icon="MailCheck">
        We sent a link to
        <b class="font-medium text-foreground">{{
            page.props.auth.user?.email
        }}</b
        >. Open it on any device to finish setting up your account.
    </AuthHeading>

    <XAlert
        v-if="status === 'verification-link-sent'"
        tone="success"
        title="We sent a new link. Only the newest one works."
    />

    <ol
        class="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border text-sm"
    >
        <li class="flex items-center gap-3 px-4 py-3.5">
            <span
                class="grid size-5.5 shrink-0 place-items-center rounded-full bg-success text-success-foreground"
            >
                <svg
                    viewBox="0 0 24 24"
                    class="size-3"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                >
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
            </span>
            Account created
        </li>
        <li
            class="flex items-center gap-3 bg-[color-mix(in_oklab,var(--color-primary)_10%,var(--color-card))] px-4 py-3.5"
            aria-current="step"
        >
            <span
                class="grid size-5.5 shrink-0 place-items-center rounded-full border-2 border-primary"
            >
                <span class="size-2 rounded-full bg-primary" />
            </span>
            <span class="font-medium">Verify your email</span>
            <span class="ml-auto text-[0.8125rem] text-primary-ink"
                >Waiting…</span
            >
        </li>
        <!-- @kit teams -->
        <li class="flex items-center gap-3 px-4 py-3.5 text-muted-foreground">
            <span
                class="size-5.5 shrink-0 rounded-full border-[1.5px] border-border-strong"
            />
            Name your workspace
        </li>
        <!-- @end -->
    </ol>

    <form @submit.prevent="form.submit(send())">
        <XButton
            type="submit"
            block
            severity="secondary"
            scheme="outline"
            :loading="form.processing"
        >
            Send the link again
        </XButton>
    </form>

    <AuthNote>
        Wrong account?
        <XLink
            :href="logout().url"
            as="button"
            method="post"
            class="font-medium text-primary-ink hover:underline"
        >
            Sign out
        </XLink>
    </AuthNote>
</template>
