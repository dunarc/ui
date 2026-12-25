<script setup lang="ts">
import { KeyRound, Laptop, Shield, Smartphone } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { onMounted, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { useXConfirmPopup } from '@/components/x/confirm-popup';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { useXToast } from '@/components/x/toast';
import { checkPassword } from '@/composables/usePasswordCheck';
import { json } from '@/lib/json';
import {
    destroy as signOutDevice,
    destroyOthers as signOutOthers,
} from '@/routes/settings/devices';
import {
    disable,
    recoveryCodes,
    regenerateRecoveryCodes,
} from '@/routes/two-factor';
import type { Device, SettingsProps } from '@/types';
import DeleteAccountDialog from '../DeleteAccountDialog.vue';
import PasswordDialog from '../PasswordDialog.vue';
import RecoveryCodesDialog from '../RecoveryCodesDialog.vue';
import SettingsRow from '../SettingsRow.vue';
import TwoFactorDialog from '../TwoFactorDialog.vue';
// @kit social
import LinkedAccounts from './LinkedAccounts.vue';
// @end
import { lastSeen, longDate } from './time';

/* Settings › Security: password, two-factor sign-in, linked accounts, devices and deleting the account. Changes take effect at once. */
const props = defineProps<{
    security: SettingsProps['security'];
    email: string;
}>();

const popup = useXConfirmPopup();
const toast = useXToast();

const changingPassword = ref(false);
const deleting = ref(false);

const twoFactorOpen = ref(false);
const twoFactorMode = ref<'enable' | 'replace'>('enable');
const codesOpen = ref(false);
const codesMode = ref<'setup' | 'new' | 'show'>('show');
const codes = ref<string[]>([]);
const busy = ref(false);

/** Times are written in the browser, so the server and the browser draw the same first page. */
const now = ref(0);

onMounted(() => (now.value = Date.now()));

const refresh = () => router.reload({ only: ['settings'] });

async function loadCodes(): Promise<boolean> {
    const response = await json<string[]>('get', recoveryCodes().url);

    codes.value = response.ok ? response.body : [];

    return response.ok;
}

async function turnOn(): Promise<void> {
    if (await checkPassword()) {
        twoFactorMode.value = 'enable';
        twoFactorOpen.value = true;
    }
}

async function replace(): Promise<void> {
    if (await checkPassword()) {
        twoFactorMode.value = 'replace';
        twoFactorOpen.value = true;
    }
}

async function onEnabled(): Promise<void> {
    if (await loadCodes()) {
        codesMode.value = 'setup';
        codesOpen.value = true;
    }
}

function onReplaced(): void {
    toast.success('Your new authenticator app is set up.');
    refresh();
}

async function showCodes(): Promise<void> {
    if ((await checkPassword()) && (await loadCodes())) {
        codesMode.value = 'show';
        codesOpen.value = true;
    }
}

async function makeNewCodes(event: MouseEvent): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: 'Make new recovery codes?',
        description: 'The codes you have now stop working.',
        confirmLabel: 'Make new codes',
        severity: 'primary',
        align: 'end',
    });

    if (!confirmed || !(await checkPassword())) {
        return;
    }

    busy.value = true;
    const made = await json('post', regenerateRecoveryCodes().url);

    if (made.ok && (await loadCodes())) {
        codesMode.value = 'new';
        codesOpen.value = true;
    }

    busy.value = false;
}

async function turnOff(event: MouseEvent): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: 'Turn off two-factor sign-in?',
        description:
            'Signing in on a new device will only ask for your password.',
        confirmLabel: 'Turn off',
        align: 'start',
    });

    if (!confirmed || !(await checkPassword())) {
        return;
    }

    const response = await json('delete', disable().url);

    if (response.ok) {
        toast.success('Two-factor sign-in is off.');
        refresh();
    }
}

function onCodesClosed(isOpen: boolean): void {
    codesOpen.value = isOpen;

    if (!isOpen && codesMode.value !== 'show') {
        if (codesMode.value === 'setup') {
            toast.success('Two-factor sign-in is on.');
        }

        codes.value = [];
        refresh();
    }
}

async function askSignOut(event: MouseEvent, device: Device): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: `Sign out ${device.name}?`,
        description: 'Anyone using it has to sign in again.',
        confirmLabel: 'Sign out',
        align: 'end',
    });

    if (confirmed) {
        router.delete(signOutDevice({ key: device.key }).url, {
            preserveScroll: true,
            preserveState: true,
        });
    }
}

async function askSignOutOthers(event: MouseEvent): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: 'Sign out everywhere else?',
        description: 'Every other device has to sign in again. This one stays.',
        confirmLabel: 'Sign out',
        align: 'end',
    });

    if (confirmed) {
        router.delete(signOutOthers().url, {
            preserveScroll: true,
            preserveState: true,
        });
    }
}

const others = () =>
    props.security.devices?.some((device) => !device.current) ?? false;
</script>

<template>
    <XSettingsSection
        title="Password"
        :description="
            security.hasPassword
                ? security.passwordChangedAt
                    ? `Last changed on ${longDate(security.passwordChangedAt)}.`
                    : 'Used with your email to sign in.'
                : 'You sign in with a linked account. Set a password to sign in with your email too.'
        "
    >
        <template #actions>
            <XButton
                severity="neutral"
                scheme="outline"
                @click="changingPassword = true"
            >
                {{
                    security.hasPassword ? 'Change password' : 'Set a password'
                }}
            </XButton>
        </template>
    </XSettingsSection>

    <XSettingsSection>
        <div class="flex items-center gap-2.5">
            <h4 class="text-[0.9375rem] leading-6 font-semibold">
                Two-factor sign-in
            </h4>
            <span
                :class="[
                    'inline-flex h-5.5 items-center gap-1.5 rounded-pill px-2 text-xs font-medium',
                    security.twoFactor
                        ? 'bg-success/12 text-success-ink'
                        : 'bg-muted text-muted-foreground',
                ]"
            >
                <span
                    class="size-1.5 rounded-full bg-current"
                    aria-hidden="true"
                />
                {{ security.twoFactor ? 'On' : 'Off' }}
            </span>
        </div>

        <div
            v-if="security.twoFactor"
            class="overflow-hidden rounded-xl border border-border"
        >
            <SettingsRow>
                <template #icon><Smartphone /></template>
                Authenticator app
                <template #meta>
                    <template v-if="security.twoFactorSince">
                        Added {{ longDate(security.twoFactorSince) }}.
                    </template>
                    Asked for each new device.
                </template>
                <template #actions>
                    <XButton severity="neutral" scheme="ghost" @click="replace">
                        Replace
                    </XButton>
                </template>
            </SettingsRow>
            <SettingsRow>
                <template #icon><KeyRound /></template>
                Recovery codes
                <template #meta>
                    <b class="font-mono font-medium text-foreground">{{
                        security.recoveryCodes
                    }}</b>
                    codes. Each works once if you lose your phone.
                </template>
                <template #actions>
                    <XButton
                        severity="neutral"
                        scheme="ghost"
                        @click="showCodes"
                    >
                        Show
                    </XButton>
                    <XButton
                        severity="neutral"
                        scheme="outline"
                        :loading="busy"
                        @click="makeNewCodes"
                    >
                        Make new codes
                    </XButton>
                </template>
            </SettingsRow>
        </div>
        <XButton
            v-if="security.twoFactor"
            severity="danger"
            scheme="link"
            class="self-start"
            @click="turnOff"
        >
            Turn off two-factor sign-in
        </XButton>

        <div v-else class="flex flex-wrap items-center gap-4">
            <span
                class="grid size-9.5 shrink-0 place-items-center rounded-[0.625rem] bg-muted text-muted-foreground"
                aria-hidden="true"
            >
                <Shield class="size-4.5" />
            </span>
            <span class="min-w-48 flex-1 text-sm text-muted-foreground">
                Ask for a code from your phone when you sign in on a new device.
                It keeps your account safe if your password leaks.
                <template v-if="!security.hasPassword">
                    Set a password first, so we can check it is you.
                </template>
            </span>
            <XButton :disabled="!security.hasPassword" @click="turnOn">
                Turn on
            </XButton>
        </div>
    </XSettingsSection>

    <!-- @kit social -->
    <LinkedAccounts
        :accounts="security.linkedAccounts"
        :has-password="security.hasPassword"
        @set-password="changingPassword = true"
    />
    <!-- @end -->

    <XSettingsSection
        v-if="security.devices"
        title="Where you are signed in"
        description="Sign out of anything you do not recognise."
    >
        <template v-if="others()" #actions>
            <XButton
                severity="neutral"
                scheme="outline"
                @click="askSignOutOthers"
            >
                Sign out everywhere else
            </XButton>
        </template>

        <div class="overflow-hidden rounded-xl border border-border">
            <SettingsRow v-for="device in security.devices" :key="device.key">
                <template #icon>
                    <Smartphone v-if="device.kind === 'phone'" />
                    <Laptop v-else />
                </template>
                {{ device.name }}
                <template v-if="device.current" #badge>
                    <span
                        class="inline-flex h-5.5 items-center rounded-pill bg-success/12 px-2 text-xs font-medium text-success-ink"
                    >
                        This device
                    </span>
                </template>
                <template #meta>
                    <span v-if="device.ip" class="font-mono">{{
                        device.ip
                    }}</span>
                    <template v-if="now">
                        {{ device.ip ? '\u00a0· ' : ''
                        }}{{
                            device.current
                                ? 'active now'
                                : lastSeen(device.lastActive, now)
                        }}
                    </template>
                </template>
                <template v-if="!device.current" #actions>
                    <XButton
                        severity="neutral"
                        scheme="ghost"
                        @click="askSignOut($event, device)"
                    >
                        Sign out
                    </XButton>
                </template>
            </SettingsRow>
        </div>
    </XSettingsSection>

    <XSettingsSection>
        <div
            class="flex flex-wrap items-center gap-4 rounded-xl border border-destructive/30 px-4.5 py-4"
        >
            <div class="flex min-w-48 flex-1 flex-col gap-1">
                <span class="text-sm font-medium">Delete my account</span>
                <span class="text-[0.8125rem] text-muted-foreground">
                    Your profile and settings go for good, and every device is
                    signed out.
                </span>
            </div>
            <XButton
                severity="neutral"
                scheme="outline"
                class="text-destructive-ink"
                @click="deleting = true"
            >
                Delete account…
            </XButton>
        </div>
    </XSettingsSection>

    <PasswordDialog
        v-model:open="changingPassword"
        :security="security"
        :email="email"
    />
    <TwoFactorDialog
        v-model:open="twoFactorOpen"
        :mode="twoFactorMode"
        @enabled="onEnabled"
        @replaced="onReplaced"
    />
    <RecoveryCodesDialog
        :open="codesOpen"
        :codes="codes"
        :mode="codesMode"
        @update:open="onCodesClosed"
    />
    <DeleteAccountDialog
        v-model:open="deleting"
        :email="email"
        :security="security"
    />
</template>
