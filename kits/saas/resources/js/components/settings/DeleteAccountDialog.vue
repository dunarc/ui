<script setup lang="ts">
import { Trash } from '@dunarc/icons';
import { computed, watch } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XPassword } from '@/components/x/password';
import { destroy } from '@/routes/settings/account';
import type { SettingsProps } from '@/types';
import SettingsModal from './SettingsModal.vue';

/* "Delete your account": type the email to be sure, then the password, if there is one. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    email: string;
    security: SettingsProps['security'];
}>();

const form = useXForm(
    z.object({
        email: z.string(),
        password: z.string(),
    }),
    {
        email: '',
        password: '',
    },
);

const typed = computed(
    () => form.email.trim().toLowerCase() === props.email.toLowerCase(),
);

const outcomes = computed(() => {
    const lines = [
        'Your profile, photo and settings are removed straight away.',
    ];
    let accounts = '';
    // @kit billing

    if (props.security.endsPlan) {
        lines.push(
            'Your paid plan is cancelled now, so nothing is charged again. The days already paid for are not refunded.',
        );
    }
    // @end

    // @kit social
    accounts = props.security.linkedAccounts
        .map((account) => account.provider.label)
        .join(' and ');
    // @end

    lines.push(
        accounts
            ? `${accounts} ${accounts.includes(' and ') ? 'are' : 'is'} unlinked, and every device is signed out.`
            : 'Every device is signed out.',
    );
    lines.push(`We send one email to ${props.email} to say it is done.`);

    return lines;
});

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
    }
});

function submit(): void {
    if (props.security.hasPassword && !form.password) {
        form.setError('password', 'Enter your password.');

        return;
    }

    form.submit(destroy(), { onFinish: () => form.reset('password') });
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        title="Delete your account"
        description="This cannot be undone."
        :icon="Trash"
        tone="danger"
        :persistent="form.processing"
    >
        <form
            id="delete-account-form"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="submit"
        >
            <ul
                class="flex flex-col gap-2.5 rounded-xl border border-border bg-muted/40 px-4 py-3.5 text-sm text-muted-foreground"
            >
                <li v-for="line in outcomes" :key="line" class="flex gap-2.5">
                    <span
                        class="mt-2 size-1.25 shrink-0 rounded-full bg-muted-foreground"
                        aria-hidden="true"
                    />
                    {{ line }}
                </li>
            </ul>

            <div class="flex flex-col gap-2">
                <label
                    for="delete-account-email"
                    class="text-[0.84375rem] font-medium"
                >
                    Type
                    <b class="font-mono font-medium">{{ email }}</b>
                    to confirm
                </label>
                <XInput
                    id="delete-account-email"
                    v-model="form.email"
                    autocomplete="off"
                    spellcheck="false"
                    :error="form.errors.email"
                />
            </div>
            <XPassword
                v-if="security.hasPassword"
                v-model="form.password"
                label="Your password"
                autocomplete="current-password"
                :error="form.errors.password"
            />
        </form>

        <template #footer>
            <XButton
                severity="neutral"
                scheme="ghost"
                :disabled="form.processing"
                @click="open = false"
            >
                Keep my account
            </XButton>
            <XButton
                type="submit"
                form="delete-account-form"
                severity="danger"
                :disabled="!typed"
                :loading="form.processing"
            >
                Delete my account
            </XButton>
        </template>
    </SettingsModal>
</template>
