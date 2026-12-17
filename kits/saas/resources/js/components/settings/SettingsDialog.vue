<script setup lang="ts">
import { Bell, Check, Keyboard, Palette, Shield, User } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, useTemplateRef, watch } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XSaveBar } from '@/components/x/save-bar';
import {
    XSettingsDialog,
    type XSettingsGroup,
} from '@/components/x/settings-dialog';
import { autosave } from '@/composables/useAutosave';
import { useAppearance } from '@/composables/useAppearance';
import { useSettings } from '@/composables/useSettings';
import { show } from '@/routes/settings';
import { update as updateProfile } from '@/routes/settings/profile';
import type { ProfileFields, SettingsProps } from '@/types';
import ConfirmPasswordDialog from './ConfirmPasswordDialog.vue';
import AppearanceSection from './sections/AppearanceSection.vue';
import NotificationsSection from './sections/NotificationsSection.vue';
import ProfileSection from './sections/ProfileSection.vue';
import SecuritySection from './sections/SecuritySection.vue';
import ShortcutsSection from './sections/ShortcutsSection.vue';

/*
 * The settings dialog, over whatever page was open. AppLayout shows it while the page has the `settings` prop,
 * which the server adds at a /settings address. Changing section only changes the address.
 */
const props = defineProps<{ settings: SettingsProps }>();

const { close } = useSettings();
const appearance = useAppearance();

const groups: XSettingsGroup[] = [
    {
        label: 'Account',
        items: [
            {
                id: 'profile',
                label: 'Profile',
                description: 'How you appear to your team.',
                icon: User,
                href: show('profile').url,
                keywords: ['name', 'photo', 'email', 'phone', 'time zone'],
            },
            {
                id: 'security',
                label: 'Security',
                description:
                    'Your password, two-factor sign-in, linked accounts and devices.',
                icon: Shield,
                href: show('security').url,
                keywords: ['password', 'two-factor', 'sessions', 'delete'],
            },
            {
                id: 'notifications',
                label: 'Notifications',
                description: 'Choose what reaches you, and where.',
                icon: Bell,
                href: show('notifications').url,
                keywords: ['email', 'summary', 'quiet'],
            },
        ],
    },
    {
        label: 'Preferences',
        items: [
            {
                id: 'appearance',
                label: 'Appearance',
                description:
                    'How the app looks for you. Changes save as you make them.',
                icon: Palette,
                href: show('appearance').url,
                keywords: [
                    'theme',
                    'dark',
                    'light',
                    'accent',
                    'colour',
                    'motion',
                    'density',
                ],
            },
            {
                id: 'shortcuts',
                label: 'Shortcuts',
                description: 'Move around without the mouse.',
                icon: Keyboard,
                href: show('shortcuts').url,
                keywords: ['keyboard', 'keys'],
            },
        ],
    },
];

const open = computed({
    get: () => true,
    set: (isOpen: boolean) => {
        if (!isOpen) {
            close();
        }
    },
});

/** The address changes with the section, without asking the server, so back steps through the sections. */
const section = computed({
    get: () => props.settings.section,
    set: (id: string) =>
        router.push({
            url: show(id).url,
            props: (current) => ({
                ...current,
                settings: { ...props.settings, section: id },
            }),
            preserveState: true,
            preserveScroll: true,
        }),
});

const current = computed(() => props.settings.section || 'profile');

/* Profile: the fields save together, through the bar under the dialog. */
const fieldsFrom = (profile: SettingsProps['profile']): ProfileFields => ({
    name: profile.name,
    job_title: profile.jobTitle ?? '',
    phone: profile.phone ?? '',
    timezone: profile.timezone,
});

const profile = useXForm(
    z.object({
        name: z.string().trim().min(1, 'Enter your name.'),
        job_title: z.string(),
        phone: z.string(),
        timezone: z.string().nullable(),
    }),
    fieldsFrom(props.settings.profile),
);

watch(
    () => props.settings.profile,
    (fresh) => {
        profile.defaults(fieldsFrom(fresh));

        if (!profile.isDirty) {
            profile.reset();
        }
    },
);

const bar = useTemplateRef('bar');

const changes: Record<keyof ProfileFields, string> = {
    name: 'name',
    job_title: 'job title',
    phone: 'phone',
    timezone: 'time zone',
};

const changedText = computed(() => {
    const saved = fieldsFrom(props.settings.profile);
    const changed = (Object.keys(changes) as (keyof ProfileFields)[]).filter(
        (field) => (profile[field] ?? '') !== (saved[field] ?? ''),
    );

    if (changed.length > 2) {
        return `You changed ${changed.length} fields`;
    }

    return `You changed your ${changed.map((field) => changes[field]).join(' and ')}`;
});

function saveProfile(): void {
    profile.submit(updateProfile(), {
        preserveScroll: true,
        preserveState: true,
    });
}

const notifications = useTemplateRef('notifications');

const idleText = computed(() => {
    if (current.value === 'notifications' || current.value === 'appearance') {
        if (autosave.saving) {
            return 'Saving…';
        }

        return autosave.failed
            ? 'Could not save. Check your connection and try again.'
            : 'Saved';
    }

    return {
        profile: 'Saved to your account',
        security: 'Changes here take effect straight away',
        shortcuts: 'These work on every page',
    }[current.value];
});

const canReset = computed(() => {
    if (current.value === 'appearance') {
        return !appearance.isDefault();
    }

    return (
        current.value === 'notifications' &&
        notifications.value?.isDefault === false
    );
});

function reset(): void {
    if (current.value === 'appearance') {
        void appearance.reset();
    } else {
        notifications.value?.reset();
    }
}
</script>

<template>
    <XSettingsDialog
        v-model:open="open"
        v-model:section="section"
        :groups="groups"
        :dirty="profile.isDirty"
        :persistent="profile.processing"
        @blocked="bar?.nudge()"
    >
        <template #profile>
            <ProfileSection
                :form="profile"
                :profile="settings.profile"
                :has-password="settings.security.hasPassword"
            />
        </template>
        <template #security>
            <SecuritySection
                :security="settings.security"
                :email="settings.profile.email"
            />
        </template>
        <template #notifications>
            <NotificationsSection
                ref="notifications"
                :notifications="settings.notifications"
            />
        </template>
        <template #appearance><AppearanceSection /></template>
        <template #shortcuts><ShortcutsSection /></template>

        <template #footer>
            <XSaveBar
                ref="bar"
                position="inline"
                :dirty="current === 'profile' && profile.isDirty"
                :saving="profile.processing"
                :title="changedText"
                saved-text="Profile saved"
                @save="saveProfile"
                @discard="profile.reset()"
            >
                <template #idle>
                    <Check
                        v-if="!autosave.failed"
                        class="size-4 shrink-0 text-success"
                        aria-hidden="true"
                    />
                    <span>{{ idleText }}</span>
                    <XButton
                        v-if="canReset"
                        severity="neutral"
                        scheme="ghost"
                        class="ms-auto"
                        @click="reset"
                    >
                        Reset to default
                    </XButton>
                </template>
            </XSaveBar>
        </template>

        <template #menu-footer>
            <span class="flex flex-col gap-1.5">
                <span class="font-mono"
                    >{{ settings.address }}{{ settings.section }}</span
                >
                <span>Every section has its own link.</span>
            </span>
        </template>
    </XSettingsDialog>

    <ConfirmPasswordDialog :hours="settings.security.confirmHours" />
</template>
