<script setup lang="ts">
import { Check, Copy, Shield } from '@dunarc/icons';
import { computed, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XOtpInput } from '@/components/x/otp-input';
import { json } from '@/lib/json';
import {
    store as startReplacement,
    update as finishReplacement,
} from '@/routes/settings/authenticator';
import {
    confirm,
    disable,
    enable,
    qrCode,
    secretKey,
} from '@/routes/two-factor';
import SettingsModal from './SettingsModal.vue';

/*
 * "Turn on two-factor sign-in", and "Replace" for a new phone. The password is checked before this opens.
 * Turning on goes through Fortify. Replacing keeps the old app working until a code from the new one is right.
 */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{ mode: 'enable' | 'replace' }>();

const emit = defineEmits<{
    /** Turned on: the recovery codes come next. */
    enabled: [];
    /** The new app is the one sign-in asks for now. */
    replaced: [];
}>();

const svg = ref('');
const key = ref('');
const code = ref('');
const error = ref('');
const loading = ref(false);
const sending = ref(false);
const copied = ref(false);
let finished = false;

const stepClass =
    'grid size-6 shrink-0 place-items-center rounded-full bg-muted font-mono text-[0.78125rem] font-semibold';

const groupedKey = computed(() => key.value.replace(/(.{4})/g, '$1 ').trim());

watch(open, async (isOpen) => {
    if (!isOpen) {
        // Turning on was left halfway: Fortify keeps the unconfirmed secret until it is removed.
        if (props.mode === 'enable' && !finished && svg.value) {
            await json('delete', disable().url);
        }

        return;
    }

    finished = false;
    svg.value = '';
    key.value = '';
    code.value = '';
    error.value = '';
    loading.value = true;

    if (props.mode === 'enable') {
        const started = await json('post', enable().url);

        if (started.ok) {
            const [qr, secret] = await Promise.all([
                json<{ svg: string }>('get', qrCode().url),
                json<{ secretKey: string }>('get', secretKey().url),
            ]);

            svg.value = qr.body.svg ?? '';
            key.value = secret.body.secretKey ?? '';
        }
    } else {
        const started = await json<{ svg: string; secretKey: string }>(
            'post',
            startReplacement().url,
        );

        svg.value = started.ok ? started.body.svg : '';
        key.value = started.ok ? started.body.secretKey : '';
    }

    loading.value = false;

    if (!svg.value) {
        error.value = 'We could not start the setup. Close this and try again.';
    }
});

async function copyKey(): Promise<void> {
    await navigator.clipboard.writeText(key.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1600);
}

async function submit(): Promise<void> {
    if (code.value.length < 6) {
        error.value = 'Type the 6-digit code from your app.';

        return;
    }

    sending.value = true;
    const response =
        props.mode === 'enable'
            ? await json('post', confirm().url, { code: code.value })
            : await json('put', finishReplacement().url, { code: code.value });
    sending.value = false;

    if (!response.ok) {
        error.value =
            response.errors.code ??
            'That code did not work. Try the newest code in your app.';
        code.value = '';

        return;
    }

    finished = true;
    open.value = false;
    if (props.mode === 'enable') {
        emit('enabled');
    } else {
        emit('replaced');
    }
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        :title="
            mode === 'enable'
                ? 'Turn on two-factor sign-in'
                : 'Replace your authenticator app'
        "
        :description="
            mode === 'enable'
                ? 'Each time you sign in on a new device, we ask for a code from your phone as well as your password.'
                : 'Your old app keeps working until the new one shows a code that works here.'
        "
        :icon="Shield"
        width="xl"
        :persistent="sending"
    >
        <form
            id="two-factor-form"
            class="flex flex-col gap-5.5 sm:flex-row sm:items-start"
            novalidate
            @submit.prevent="submit"
        >
            <div class="flex shrink-0 flex-col items-center gap-2.5">
                <span
                    role="img"
                    aria-label="QR code for your authenticator app"
                    class="grid size-44 place-items-center rounded-2xl border border-border bg-white p-3 [&_svg]:size-full"
                >
                    <span
                        v-if="loading"
                        class="size-full animate-pulse rounded-lg bg-neutral-100"
                    />
                    <!-- eslint-disable-next-line vue/no-v-html -- Fortify draws the QR code as SVG on the server. -->
                    <span v-else class="size-full" v-html="svg" />
                </span>
                <span class="text-xs text-muted-foreground">
                    Scan with your phone
                </span>
            </div>

            <ol class="flex min-w-0 flex-1 flex-col gap-4.5">
                <li class="flex gap-3">
                    <span :class="stepClass">1</span>
                    <span class="flex min-w-0 flex-col gap-2">
                        <span class="pt-0.5 text-sm font-medium">
                            Open your authenticator app
                        </span>
                        <span class="text-sm text-muted-foreground">
                            Google Authenticator, 1Password, Authy or any app
                            that makes 6-digit codes.
                        </span>
                    </span>
                </li>
                <li class="flex gap-3">
                    <span :class="stepClass">2</span>
                    <span class="flex min-w-0 flex-1 flex-col gap-2">
                        <span class="pt-0.5 text-sm font-medium">
                            Scan the code, or type this key
                        </span>
                        <span
                            class="flex h-10 items-center gap-2 rounded-lg bg-muted pr-1.5 pl-3"
                        >
                            <span
                                class="min-w-0 flex-1 truncate font-mono text-[0.84375rem] tracking-wider"
                            >
                                {{ groupedKey }}
                            </span>
                            <XButton
                                size="sm"
                                severity="neutral"
                                scheme="ghost"
                                :disabled="!key"
                                @click="copyKey"
                            >
                                <component
                                    :is="copied ? Check : Copy"
                                    class="size-3.5"
                                />
                                {{ copied ? 'Copied' : 'Copy' }}
                            </XButton>
                        </span>
                    </span>
                </li>
                <li class="flex gap-3">
                    <span :class="stepClass">3</span>
                    <span class="flex min-w-0 flex-col gap-2">
                        <span
                            class="pt-0.5 text-sm font-medium"
                            id="two-factor-code"
                        >
                            Type the code it shows
                        </span>
                        <XOtpInput
                            v-model="code"
                            :length="6"
                            :error="error"
                            aria-labelledby="two-factor-code"
                            @complete="submit"
                        />
                    </span>
                </li>
            </ol>
        </form>

        <template v-if="mode === 'enable'" #footer-start>Step 1 of 2</template>
        <template #footer>
            <XButton
                severity="neutral"
                scheme="ghost"
                :disabled="sending"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton
                type="submit"
                form="two-factor-form"
                :loading="sending"
                :disabled="loading"
            >
                {{ mode === 'enable' ? 'Turn on' : 'Use the new app' }}
            </XButton>
        </template>
    </SettingsModal>
</template>
