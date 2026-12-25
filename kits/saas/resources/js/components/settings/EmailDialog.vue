<script setup lang="ts">
import { Mail } from '@dunarc/icons';
import { watch } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XPassword } from '@/components/x/password';
import { store } from '@/routes/settings/email';
import ForgotPasswordLink from './ForgotPasswordLink.vue';
import SettingsModal from './SettingsModal.vue';

/* "Change your email": the new address gets a link, and only takes over once it is opened. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    email: string;
    hasPassword: boolean;
}>();

const form = useXForm(
    z.object({
        email: z.email('That does not look like an email address.'),
        password: z.string(),
    }),
    {
        email: '',
        password: '',
    },
);

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
    }
});

function submit(): void {
    if (props.hasPassword && !form.password) {
        form.setError('password', 'Enter your password.');

        return;
    }

    form.submit(store(), {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => (open.value = false),
        onFinish: () => form.reset('password'),
    });
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        title="Change your email"
        description="We send a link to the new address. Until you open it, you keep signing in with the old one."
        :icon="Mail"
        :persistent="form.processing"
    >
        <form
            id="email-form"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="submit"
        >
            <XInput :model-value="email" label="Now" readonly />
            <XInput
                v-model="form.email"
                label="New email"
                type="email"
                autocomplete="email"
                :error="form.errors.email"
            >
                <template #leading><Mail /></template>
            </XInput>
            <XPassword
                v-if="hasPassword"
                v-model="form.password"
                label="Your password"
                autocomplete="current-password"
                :error="form.errors.password"
            >
                <template #label-aside><ForgotPasswordLink /></template>
            </XPassword>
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
            <XButton type="submit" form="email-form" :loading="form.processing">
                Send the link
            </XButton>
        </template>
    </SettingsModal>
</template>
