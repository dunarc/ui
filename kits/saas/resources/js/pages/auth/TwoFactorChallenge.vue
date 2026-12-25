<script setup lang="ts">
import { ShieldCheck } from '@dunarc/icons';
import { Head, useForm } from '@inertiajs/vue3';
import { nextTick, ref, useTemplateRef } from 'vue';
import AuthBack from '@/components/auth/AuthBack.vue';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import AuthNote from '@/components/auth/AuthNote.vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XOtpInput } from '@/components/x/otp-input';
import { store } from '@/routes/two-factor/login';

const useRecovery = ref(false);
const recoveryInput = useTemplateRef('recoveryInput');
const form = useForm({
    code: '',
    recovery_code: '',
});

const submit = () => form.submit(store(), { onError: () => form.reset() });

const toggle = async () => {
    useRecovery.value = !useRecovery.value;
    form.clearErrors();
    form.reset();
    await nextTick();
    recoveryInput.value?.focus();
};
</script>

<template>
    <Head title="Two-factor check" />

    <AuthHeading
        :title="useRecovery ? 'Use a recovery code' : 'Two-factor check'"
        :icon="ShieldCheck"
    >
        {{
            useRecovery
                ? 'Enter one of the recovery codes you saved when you turned on two-factor sign-in. Each works once.'
                : 'Enter the 6-digit code from your authenticator app.'
        }}
    </AuthHeading>

    <form class="flex flex-col gap-6" novalidate @submit.prevent="submit">
        <XInput
            v-if="useRecovery"
            ref="recoveryInput"
            v-model="form.recovery_code"
            label="Recovery code"
            autocomplete="one-time-code"
            :error="form.errors.recovery_code"
        />
        <XOtpInput
            v-else
            v-model="form.code"
            label="Code"
            :error="form.errors.code"
            @complete="submit"
        />
        <XButton type="submit" block :loading="form.processing">Verify</XButton>
    </form>

    <AuthNote>
        {{ useRecovery ? 'Found your phone?' : 'Lost your phone?' }}
        <button
            type="button"
            class="font-medium text-primary-ink hover:underline"
            @click="toggle"
        >
            {{
                useRecovery ? 'Use a code from your app' : 'Use a recovery code'
            }}
        </button>
    </AuthNote>

    <AuthBack />
</template>
