<script setup lang="ts">
import { Info, KeyRound } from '@dunarc/icons';
import { computed, watch } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { useXForm } from '@/components/x/form';
import { XPassword } from '@/components/x/password';
import { store, update } from '@/routes/settings/password';
import type { SettingsProps } from '@/types';
import ForgotPasswordLink from './ForgotPasswordLink.vue';
import SettingsModal from './SettingsModal.vue';

/* Change password, or Set a password for someone who has only signed in with Google or GitHub. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    security: SettingsProps['security'];
    email: string;
}>();

const setting = computed(() => !props.security.hasPassword);

const form = useXForm(
    z.object({
        current_password: z.string(),
        password: z.string().min(1, 'Choose a password.'),
        sign_out_others: z.boolean(),
    }),
    {
        current_password: '',
        password: '',
        sign_out_others: true,
    },
);

const others = computed(
    () => props.security.devices?.filter((device) => !device.current) ?? [],
);

const othersText = computed(() => {
    const names = others.value.map((device) => device.name);
    const list =
        names.length > 1
            ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
            : names[0];

    return names.length === 1
        ? `1 other device is signed in: ${list}.`
        : `${names.length} other devices are signed in: ${list}.`;
});

/** Google, or Google and GitHub, for the words of Set a password. */
const providers = computed<string | null>(() => {
    // @kit social
    const labels = props.security.linkedAccounts.map(
        (account) => account.provider.label,
    );

    if (labels.length > 0) {
        return labels.join(' and ');
    }
    // @end

    return null;
});

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
    }
});

function submit(): void {
    if (!setting.value && !form.current_password) {
        form.setError('current_password', 'Enter your current password.');

        return;
    }

    form.submit(setting.value ? store() : update(), {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => (open.value = false),
        onFinish: () => form.reset('current_password', 'password'),
    });
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        :title="setting ? 'Set a password' : 'Change your password'"
        :description="
            setting
                ? providers
                    ? `You sign in with ${providers} now. With a password you can also sign in with ${email}.`
                    : `With a password you can sign in with ${email}.`
                : 'You stay signed in on this device.'
        "
        :icon="setting ? KeyRound : undefined"
        :persistent="form.processing"
    >
        <form
            id="password-form"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="submit"
        >
            <XPassword
                v-if="!setting"
                v-model="form.current_password"
                label="Current password"
                :error="form.errors.current_password"
                autocomplete="current-password"
                autofocus
            >
                <template #label-aside><ForgotPasswordLink /></template>
            </XPassword>

            <XPassword
                v-model="form.password"
                label="New password"
                :rules="security.passwordRules"
                strength
                :error="form.errors.password"
                :autofocus="setting"
            />

            <div
                v-if="!setting && others.length > 0"
                class="rounded-xl border border-border bg-muted/40 px-4 py-3.5"
            >
                <XCheckbox
                    v-model="form.sign_out_others"
                    label="Sign out of my other devices"
                    :hint="othersText"
                />
            </div>

            <p
                v-if="setting && providers"
                class="flex gap-2.5 rounded-xl bg-primary/10 px-3.5 py-3 text-[0.8125rem] text-primary-ink"
            >
                <Info class="mt-px size-4 shrink-0" aria-hidden="true" />
                <span>
                    {{ providers }}
                    {{ providers.includes(' and ') ? 'stay' : 'stays' }}
                    linked. You can unlink
                    {{ providers.includes(' and ') ? 'them' : 'it' }} once the
                    password is set.
                </span>
            </p>
        </form>

        <template #footer>
            <XButton
                severity="neutral"
                scheme="ghost"
                :disabled="form.processing"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton
                type="submit"
                form="password-form"
                :loading="form.processing"
            >
                {{ setting ? 'Set password' : 'Change password' }}
            </XButton>
        </template>
    </SettingsModal>
</template>
