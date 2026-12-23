<script setup lang="ts">
import { Bell, Check, Keyboard, Palette, Shield, User } from '@dunarc/icons';
// @kit teams
import { Home, Users } from '@dunarc/icons';
// @end
// @kit billing
import { CreditCard } from '@dunarc/icons';
// @end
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
// @kit teams
import { update as updateTeam } from '@/routes/settings/team';
// @end
import type { ProfileFields, SettingsProps } from '@/types';
import ConfirmPasswordDialog from './ConfirmPasswordDialog.vue';
import AppearanceSection from './sections/AppearanceSection.vue';
// @kit billing
import BillingSection from './sections/BillingSection.vue';
// @end
// @kit teams
import GeneralSection from './sections/GeneralSection.vue';
import MembersSection from './sections/MembersSection.vue';
// @end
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

// @kit billing
/** Billing, for owners and admins, or the person who pays without teams. */
function billingItems(): XSettingsGroup['items'] {
    const billing = props.settings.billing;

    if (!billing) {
        return [];
    }

    return [
        {
            id: 'billing',
            label: 'Billing',
            description: 'Your plan, payment method and invoices.',
            icon: CreditCard,
            href: show({ section: 'billing' }).url,
            badge: billing.plan.name,
            badgeTone: 'primary',
            keywords: [
                'plan',
                'card',
                'invoice',
                'seats',
                'upgrade',
                'cancel',
                'storage',
            ],
        },
    ];
}

/** Billing under Account, where it sits when the person pays. With teams the open team pays, so it sits under the team. */
function accountBillingItems(): XSettingsGroup['items'] {
    // @kit teams
    if (props.settings.team) {
        return [];
    }

    // @end
    return billingItems();
}

// @end
// @kit teams
/** The open team's own sections, under its name. */
function teamGroups(): XSettingsGroup[] {
    const team = props.settings.team;

    if (!team) {
        return [];
    }

    return [
        {
            label: team.name,
            items: [
                {
                    id: 'general',
                    label: 'General',
                    description: `The name and address of ${team.name}.`,
                    icon: Home,
                    href: show({ section: 'general' }).url,
                    keywords: [
                        'team',
                        'name',
                        'logo',
                        'address',
                        'owner',
                        'delete',
                        'leave',
                    ],
                },
                {
                    id: 'members',
                    label: 'Members',
                    description: `Who is in ${team.name}, and what they can do.`,
                    icon: Users,
                    href: show({ section: 'members' }).url,
                    keywords: ['invite', 'people', 'roles', 'admin', 'remove'],
                },
                // @kit billing
                ...billingItems(),
                // @end
            ],
        },
    ];
}
// @end

const groups = computed<XSettingsGroup[]>(() => [
    {
        label: 'Account',
        items: [
            {
                id: 'profile',
                label: 'Profile',
                description: 'How you appear to your team.',
                icon: User,
                href: show({ section: 'profile' }).url,
                keywords: ['name', 'photo', 'email', 'phone', 'time zone'],
            },
            {
                id: 'security',
                label: 'Security',
                description:
                    'Your password, two-factor sign-in, linked accounts and devices.',
                icon: Shield,
                href: show({ section: 'security' }).url,
                keywords: ['password', 'two-factor', 'sessions', 'delete'],
            },
            {
                id: 'notifications',
                label: 'Notifications',
                description: 'Choose what reaches you, and where.',
                icon: Bell,
                href: show({ section: 'notifications' }).url,
                keywords: ['email', 'summary', 'quiet'],
            },
            // @kit billing
            ...accountBillingItems(),
            // @end
        ],
    },
    // @kit teams
    ...teamGroups(),
    // @end
    {
        label: 'Preferences',
        items: [
            {
                id: 'appearance',
                label: 'Appearance',
                description:
                    'How the app looks for you. Changes save as you make them.',
                icon: Palette,
                href: show({ section: 'appearance' }).url,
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
                href: show({ section: 'shortcuts' }).url,
                keywords: ['keyboard', 'keys'],
            },
        ],
    },
]);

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
            url: show({ section: id }).url,
            props: (current) => ({
                ...current,
                settings: {
                    ...props.settings,
                    section: id,
                },
            }),
            preserveState: true,
            preserveScroll: true,
        }),
});

const current = computed(() => props.settings.section || 'profile');
// @kit billing

/** Whoever pays: the team that is open, or the person without teams. */
const payer = computed(() => {
    let name = props.settings.profile.name;
    // @kit teams
    name = props.settings.team?.name ?? name;
    // @end

    return name;
});
// @end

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

// @kit teams
/* General: the team's name and address save together, through the same bar. */
const teamFields = () => ({
    name: props.settings.team?.name ?? '',
    slug: props.settings.team?.slug ?? '',
});
const team = useXForm(
    z.object({
        name: z.string().trim().min(1, 'Give the team a name.'),
        slug: z.string().trim().min(3, 'Use at least 3 letters or numbers.'),
    }),
    teamFields(),
);

watch(
    () => props.settings.team,
    () => {
        team.defaults(teamFields());

        if (!team.isDirty) {
            team.reset();
        }
    },
);

function saveTeam(): void {
    team.submit(updateTeam(), { preserveScroll: true });
}

// @end
const bar = useTemplateRef('bar');

/** What the bar under the dialog saves in the section that is open. */
const saving = computed(() => {
    let form: {
        dirty: boolean;
        busy: boolean;
        title: string;
        saved: string;
        save: () => void;
        discard: () => void;
    } = {
        dirty: current.value === 'profile' && profile.isDirty,
        busy: profile.processing,
        title: changedText.value,
        saved: 'Profile saved',
        save: saveProfile,
        discard: () => void profile.reset(),
    };
    // @kit teams
    if (current.value === 'general') {
        const changed = [
            team.name !== (props.settings.team?.name ?? '') && 'name',
            team.slug !== (props.settings.team?.slug ?? '') && 'address',
        ].filter(Boolean);
        form = {
            dirty: team.isDirty,
            busy: team.processing,
            title: `You changed the team ${changed.join(' and ') || 'name'}`,
            saved: 'Team saved',
            save: saveTeam,
            discard: () => void team.reset(),
        };
    }
    // @end

    return form;
});

/** Leaving the dialog with unsaved changes in any section asks first. */
const dirty = computed(() => {
    let changed = profile.isDirty;
    // @kit teams
    changed = changed || team.isDirty;
    // @end

    return changed;
});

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

    const texts: Record<string, string> = {
        profile: 'Saved to your account',
        security: 'Changes here take effect straight away',
        shortcuts: 'These work on every page',
    };
    // @kit teams
    texts.general = 'Saved for everyone in the team';
    texts.members = 'Changes here take effect straight away';
    // @end
    // @kit billing
    texts.billing = 'Changes here take effect straight away';
    // @end

    return texts[current.value];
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
        :dirty="dirty"
        :persistent="saving.busy"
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
        <!-- @kit teams -->
        <template v-if="settings.team" #general>
            <GeneralSection
                :team="settings.team"
                :members="settings.members"
                :form="team"
            />
        </template>
        <template v-if="settings.team && settings.members" #members>
            <MembersSection :team="settings.team" :members="settings.members" />
        </template>
        <!-- @end -->
        <!-- @kit billing -->
        <template v-if="settings.billing" #billing>
            <BillingSection :billing="settings.billing" :payer="payer" />
        </template>
        <!-- @end -->
        <template #appearance><AppearanceSection /></template>
        <template #shortcuts><ShortcutsSection /></template>

        <template #footer>
            <XSaveBar
                ref="bar"
                position="inline"
                :dirty="saving.dirty"
                :saving="saving.busy"
                :title="saving.title"
                :saved-text="saving.saved"
                @save="saving.save()"
                @discard="saving.discard()"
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
