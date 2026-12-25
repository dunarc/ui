<script setup lang="ts">
import { ArrowUpRight, Clock, KeyRound, Mail } from '@dunarc/icons';
import { Head } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { z } from 'zod';
import AuthBack from '@/components/auth/AuthBack.vue';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { email } from '@/routes/password';

const props = defineProps<{
    status?: string;
    /** Minutes the link works for. */
    expires: number;
    /** Seconds before another link can be sent. */
    throttle: number;
}>();

const form = useXForm(
    z.object({ email: z.email('Enter your email address.') }),
    { email: '' },
);

// Once the link is sent, the same page says so, and counts down until it can be sent again.
const sent = computed(() => Boolean(props.status) && !form.hasErrors);
const wait = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;

watch(
    sent,
    (now) => {
        if (!now) return;
        wait.value = props.throttle;
        clearInterval(timer);
        timer = setInterval(() => {
            wait.value = Math.max(0, wait.value - 1);
            if (wait.value === 0) clearInterval(timer);
        }, 1000);
    },
    { immediate: true },
);

onBeforeUnmount(() => clearInterval(timer));

const countdown = computed(
    () =>
        `${Math.floor(wait.value / 60)}:${String(wait.value % 60).padStart(2, '0')}`,
);

const send = () => form.submit(email(), { preserveState: true });
</script>

<template>
    <Head :title="sent ? 'Check your email' : 'Forgot password'" />

    <template v-if="!sent">
        <AuthHeading title="Forgot your password?" :icon="KeyRound">
            Enter the email you sign in with and we will send you a link to set
            a new one.
        </AuthHeading>

        <form class="flex flex-col gap-6" novalidate @submit.prevent="send">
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
            <XButton type="submit" block :loading="form.processing">
                Email me a reset link
            </XButton>
        </form>
    </template>

    <template v-else>
        <AuthHeading title="Check your email" :icon="Mail">
            <template #badge>
                <span
                    class="absolute -top-1.25 -right-1.25 grid size-4.5 place-items-center rounded-full bg-success text-success-foreground ring-3 ring-card"
                >
                    <svg
                        viewBox="0 0 24 24"
                        class="size-2.75"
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
            </template>
            We sent a reset link to
            <b class="font-medium text-foreground">{{ form.email }}</b>. It
            works for {{ expires }} minutes.
        </AuthHeading>

        <div class="grid grid-cols-2 gap-2.5">
            <XButton as-child severity="secondary" scheme="outline">
                <a
                    href="https://mail.google.com"
                    target="_blank"
                    rel="noopener"
                >
                    Open Gmail
                    <ArrowUpRight class="size-3.5 text-muted-foreground" />
                </a>
            </XButton>
            <XButton as-child severity="secondary" scheme="outline">
                <a
                    href="https://outlook.live.com/mail"
                    target="_blank"
                    rel="noopener"
                >
                    Open Outlook
                    <ArrowUpRight class="size-3.5 text-muted-foreground" />
                </a>
            </XButton>
        </div>

        <div
            class="flex items-center gap-3 rounded-lg bg-muted px-4 py-3.5 text-sm text-muted-foreground"
        >
            <Clock class="size-4.25 shrink-0" aria-hidden="true" />
            <span v-if="wait > 0" class="flex-1" aria-live="polite">
                No email? Check spam, or send it again in
                <b class="font-mono font-medium text-foreground">{{
                    countdown
                }}</b>
            </span>
            <template v-else>
                <span class="flex-1">No email? Check spam first.</span>
                <XButton
                    scheme="link"
                    size="sm"
                    :loading="form.processing"
                    @click="send"
                >
                    Send it again
                </XButton>
            </template>
        </div>
    </template>

    <AuthBack />
</template>
