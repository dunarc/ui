<script setup lang="ts">
import { Lock } from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XPassword } from '@/components/x/password';
import {
    answerPasswordCheck,
    askingForPassword,
} from '@/composables/usePasswordCheck';
import { json } from '@/lib/json';
import { store } from '@/routes/password/confirm';
import ForgotPasswordLink from './ForgotPasswordLink.vue';
import SettingsModal from './SettingsModal.vue';

/* "Confirm it is you": Fortify asks for the password before two-factor changes, then trusts it for a few hours. */
const props = defineProps<{
    /** What needs the password, for the line under the title. */
    reason?: string;
    /** How long Fortify trusts it. */
    hours: number;
}>();

const page = usePage();
const user = computed(() => page.props.auth.user);

const password = ref('');
const error = ref('');
const sending = ref(false);

const open = computed({
    get: () => askingForPassword.value,
    set: (isOpen: boolean) => {
        if (!isOpen) {
            close(false);
        }
    },
});

function close(confirmed: boolean): void {
    password.value = '';
    error.value = '';
    answerPasswordCheck(confirmed);
}

async function confirm(): Promise<void> {
    if (!password.value) {
        error.value = 'Enter your password.';

        return;
    }

    sending.value = true;
    const response = await json('post', store().url, {
        password: password.value,
    });
    sending.value = false;

    if (response.ok) {
        close(true);
    } else {
        error.value = response.errors.password ?? 'That is not your password.';
    }
}

const wait = computed(
    () => `${props.hours} ${props.hours === 1 ? 'hour' : 'hours'}`,
);
</script>

<template>
    <SettingsModal
        v-model:open="open"
        title="Confirm it is you"
        :description="
            reason ?? 'Changes to two-factor sign-in need your password first.'
        "
        :icon="Lock"
        width="sm"
        :persistent="sending"
    >
        <form
            id="confirm-password"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="confirm"
        >
            <span
                v-if="user"
                class="flex items-center gap-2 self-start rounded-pill border border-border py-1 pr-3 pl-1 text-[0.8125rem]"
            >
                <XAvatar
                    :name="user.name"
                    :src="user.avatar"
                    size="xs"
                    colorful
                    decorative
                />
                {{ user.email }}
            </span>
            <XPassword
                v-model="password"
                label="Password"
                :error="error"
                autocomplete="current-password"
                autofocus
            >
                <template #label-aside><ForgotPasswordLink /></template>
            </XPassword>
        </form>

        <template #footer-start>
            We will not ask again for {{ wait }}.
        </template>
        <template #footer>
            <XButton
                severity="neutral"
                scheme="ghost"
                :disabled="sending"
                @click="close(false)"
            >
                Cancel
            </XButton>
            <XButton type="submit" form="confirm-password" :loading="sending">
                Confirm
            </XButton>
        </template>
    </SettingsModal>
</template>
