<script setup lang="ts">
import { Bell, Building, CreditCard, Keyboard, Laptop, Monitor, Moon, Palette, Shield, Smartphone, Sun, User, Users } from '@dunarc/icons';
import { computed, reactive, ref, useTemplateRef } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XAvatarField } from '@/components/x/avatar-field';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XKbd } from '@/components/x/kbd';
import { XPhoneInput } from '@/components/x/phone-input';
import { XRadioCards } from '@/components/x/radio-cards';
import { XSaveBar } from '@/components/x/save-bar';
import { XSelect } from '@/components/x/select';
import { XSettingsDialog, XSettingsSection, type XSettingsGroup } from '@/components/x/settings-dialog';
import { XSwitch } from '@/components/x/switch';
import { useTheme, type XThemePreference } from '@/components/x/theme-toggle';
import { people } from '../media';

const groups: XSettingsGroup[] = [
    {
        label: 'Account',
        items: [
            { id: 'profile', label: 'Profile', description: 'How you appear to your team.', icon: User, href: '#profile', keywords: ['name', 'photo', 'email', 'phone'] },
            { id: 'security', label: 'Security', description: 'Your password, two-factor sign-in and devices.', icon: Shield, href: '#security', keywords: ['password', 'two-factor', 'sessions'] },
            { id: 'notifications', label: 'Notifications', description: 'Choose what reaches you, and where.', icon: Bell, href: '#notifications', keywords: ['email', 'quiet'] },
        ],
    },
    {
        label: 'Workspace',
        items: [
            { id: 'general', label: 'General', description: 'The name and address of Halcyon Studio.', icon: Building, href: '#general', keywords: ['team', 'logo', 'delete'] },
            { id: 'members', label: 'Members', description: 'Who is in Halcyon Studio, and what they can do.', icon: Users, href: '#members', badge: 6, keywords: ['invite', 'roles'] },
            { id: 'billing', label: 'Billing', description: 'Your plan, payment method and invoices.', icon: CreditCard, href: '#billing', badge: 'Pro', badgeTone: 'primary', keywords: ['plan', 'invoice', 'card'] },
        ],
    },
    {
        label: 'Preferences',
        items: [
            { id: 'appearance', label: 'Appearance', description: 'How the app looks on this device.', icon: Palette, href: '#appearance', keywords: ['theme', 'dark', 'motion'] },
            { id: 'shortcuts', label: 'Shortcuts', description: 'Move around without the mouse.', icon: Keyboard, href: '#shortcuts', keywords: ['keyboard'] },
        ],
    },
];

const open = ref(false);
const section = ref('profile');
const bar = useTemplateRef('bar');

// Profile and General save with the bar. The other sections save as soon as something changes.
const savedProfile = ref({ name: people.ada.name, title: 'Founder', phone: '+2348012345678', zone: 'Africa/Lagos' });
const profile = reactive({ ...savedProfile.value });
const photo = ref<string | null>(people.ada.src);

const savedTeam = ref({ name: 'Halcyon Studio', address: 'halcyon-studio' });
const team = reactive({ ...savedTeam.value });

const changed = (now: object, then: object) => JSON.stringify(now) !== JSON.stringify(then);
const dirty = computed(() => changed(profile, savedProfile.value) || changed(team, savedTeam.value));
const saving = ref(false);

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    savedProfile.value = { ...profile };
    savedTeam.value = { ...team };
    saving.value = false;
}

function discard() {
    Object.assign(profile, savedProfile.value);
    Object.assign(team, savedTeam.value);
}

const idle: Record<string, string> = {
    profile: 'Saved to your account',
    general: 'Saved for everyone in the team',
    shortcuts: 'These work on every page',
    notifications: 'Changes save as you make them',
    appearance: 'Changes save as you make them',
};

const zones = [
    { value: 'Africa/Lagos', label: 'Lagos (WAT, UTC+1)' },
    { value: 'Africa/Accra', label: 'Accra (GMT, UTC+0)' },
    { value: 'Africa/Nairobi', label: 'Nairobi (EAT, UTC+3)' },
    { value: 'Europe/London', label: 'London (GMT, UTC+0)' },
    { value: 'America/New_York', label: 'New York (EST, UTC−5)' },
];

const devices = [
    { name: 'MacBook Pro · Chrome', where: 'Lagos, Nigeria · active now', icon: Laptop, current: true },
    { name: 'iPhone · Safari', where: 'Lagos, Nigeria · 2 hours ago', icon: Smartphone, current: false },
    { name: 'Windows · Edge', where: 'Abuja, Nigeria · 12 Dec', icon: Monitor, current: false },
];

const events = reactive([
    { label: 'Someone mentions me', note: 'In comments and descriptions', email: true, app: true },
    { label: 'New comments on my projects', note: 'Projects you own or are a member of', email: true, app: true },
    { label: 'A project I own changes status', note: 'For example, from On track to At risk', email: false, app: true },
    { label: 'Due dates are close', note: 'One day before, at 09:00 your time', email: true, app: true },
    { label: 'Payments and invoices', note: 'Receipts and failed payments', email: true, app: false },
]);
const quietHours = ref(true);

const members = [
    { ...people.ada, name: `${people.ada.name} (you)`, email: 'ada@halcyon.studio', role: 'Owner', seen: 'Now' },
    { ...people.zainab, email: 'zainab@halcyon.studio', role: 'Admin', seen: 'Now' },
    { ...people.kelechi, email: 'kelechi@halcyon.studio', role: 'Member', seen: '2 hours ago' },
    { ...people.grace, email: 'grace@halcyon.studio', role: 'Member', seen: 'Yesterday' },
    { ...people.tunde, email: 'tunde@halcyon.studio', role: 'Member', seen: '12 Dec' },
    { ...people.chioma, email: 'chioma@halcyon.studio', role: 'Member', seen: '9 Dec' },
];

const invoices = [
    { date: '15 Dec 2026', what: '2 more seats, until 15 Jan', amount: '$48.00' },
    { date: '2 Nov 2026', what: '100 GB more storage', amount: '$40.00' },
    { date: '15 Jan 2026', what: 'Pro yearly, 6 seats', amount: '$1,728.00' },
];

const { preference, setPreference } = useTheme();
const theme = computed({ get: () => preference.value ?? 'system', set: (value: XThemePreference) => setPreference(value) });
const themes = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'Match device', icon: Monitor },
];
const motion = ref('subtle');
const motions = [
    { value: 'none', label: 'None', description: 'Nothing moves. Changes appear at once.' },
    { value: 'subtle', label: 'Subtle', description: 'Short fades and slides. The default.' },
    { value: 'full', label: 'Full', description: 'Springs, effects and playful details.' },
];

const shortcuts = [
    { group: 'General', keys: [['Search and jump', ['⌘', 'K']], ['Open settings', ['⌘', ',']], ['Show shortcuts', ['?']]] },
    { group: 'Forms', keys: [['Save', ['⌘', 'S']], ['Submit', ['⌘', '↵']], ['Close a dialog', ['Esc']]] },
] as const;

function upload(file: File) {
    photo.value = URL.createObjectURL(file);
}
</script>

<template>
    <XSettingsDialog v-model:open="open" v-model:section="section" :groups="groups" :dirty="dirty" @blocked="bar?.nudge()">
        <template #trigger><XButton>Open settings</XButton></template>

        <template #profile>
            <XSettingsSection>
                <XAvatarField :name="profile.name" :src="photo" label="Profile photo" hint="PNG or JPG, at least 256 pixels square." @upload="upload" @remove="photo = null" />
            </XSettingsSection>
            <XSettingsSection>
                <div class="grid gap-4 @xl:grid-cols-2">
                    <XInput v-model="profile.name" label="Full name" />
                    <XInput v-model="profile.title" label="Job title" />
                </div>
                <XInput model-value="ada@halcyon.studio" label="Email" readonly hint="A new address only takes over after you open the link we send to it." />
                <div class="grid gap-4 @xl:grid-cols-2">
                    <XPhoneInput v-model="profile.phone" label="Phone" />
                    <XSelect v-model="profile.zone" :options="zones" label="Time zone" />
                </div>
            </XSettingsSection>
        </template>

        <template #security>
            <XSettingsSection title="Password" description="Last changed on 2 Sep 2026.">
                <template #actions><XButton severity="neutral" scheme="outline">Change password</XButton></template>
            </XSettingsSection>
            <XSettingsSection title="Two-factor sign-in" description="A code from your authenticator app for each new device. 8 of 10 recovery codes left.">
                <template #actions>
                    <XBadge tone="success">On</XBadge>
                    <XButton severity="neutral" scheme="outline">Make new codes</XButton>
                </template>
            </XSettingsSection>
            <XSettingsSection title="Where you are signed in" description="Sign out of anything you do not recognise.">
                <template #actions><XButton severity="neutral" scheme="outline">Sign out everywhere else</XButton></template>
                <ul class="divide-y divide-border rounded-xl border border-border">
                    <li v-for="device in devices" :key="device.name" class="flex items-center gap-3.5 px-4 py-3">
                        <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><component :is="device.icon" class="size-4" aria-hidden="true" /></span>
                        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span class="flex items-center gap-2 text-sm font-medium">{{ device.name }}<XBadge v-if="device.current" tone="success">This device</XBadge></span>
                            <span class="text-[0.8125rem] text-muted-foreground">{{ device.where }}</span>
                        </span>
                        <XButton v-if="!device.current" severity="neutral" scheme="ghost" size="sm">Sign out</XButton>
                    </li>
                </ul>
            </XSettingsSection>
            <XSettingsSection title="Delete my account" description="You own Halcyon Studio, so give it to someone else first.">
                <template #actions><XButton severity="danger" scheme="outline" disabled>Delete account</XButton></template>
            </XSettingsSection>
        </template>

        <template #notifications>
            <XSettingsSection>
                <div class="overflow-hidden rounded-xl border border-border">
                    <table class="w-full text-sm">
                        <thead class="bg-muted/50 text-xs text-muted-foreground">
                            <tr>
                                <th scope="col" class="px-4 py-2.5 text-left font-medium">Tell me when</th>
                                <th scope="col" class="w-20 px-2 py-2.5 font-medium @xl:w-28">Email</th>
                                <th scope="col" class="w-20 px-2 py-2.5 font-medium @xl:w-28">In the app</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-border border-t border-border">
                            <tr v-for="event in events" :key="event.label">
                                <th scope="row" class="px-4 py-3 text-left font-normal">
                                    <span class="block font-medium">{{ event.label }}</span>
                                    <span class="block text-[0.8125rem] text-muted-foreground">{{ event.note }}</span>
                                </th>
                                <td class="px-2 py-3 text-center"><XSwitch v-model="event.email" :aria-label="`Email: ${event.label}`" class="inline-flex" /></td>
                                <td class="px-2 py-3 text-center"><XSwitch v-model="event.app" :aria-label="`In the app: ${event.label}`" class="inline-flex" /></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </XSettingsSection>
            <XSettingsSection>
                <XSwitch v-model="quietHours" label="Quiet hours" hint="No emails or sounds between 20:00 and 07:00. Mentions still show in the app." reverse />
            </XSettingsSection>
        </template>

        <template #general>
            <XSettingsSection>
                <XInput v-model="team.name" label="Team name" />
                <XInput v-model="team.address" label="Team address" prefix="halcyon.app/" hint="Old links keep working for 30 days after a change." />
            </XSettingsSection>
            <XSettingsSection title="Owner: Ada Okafor (you)" description="Owners manage billing and can delete the team.">
                <template #actions><XButton severity="neutral" scheme="outline">Transfer ownership</XButton></template>
            </XSettingsSection>
            <XSettingsSection title="Delete Halcyon Studio" description="Removes 24 projects, their files and the plan, for all 6 members.">
                <template #actions><XButton severity="danger">Delete team</XButton></template>
            </XSettingsSection>
        </template>

        <template #members>
            <XSettingsSection title="Invite people" description="They get an email with a link that works for 7 days.">
                <div class="flex flex-col gap-2 @md:flex-row @md:items-start">
                    <XInput type="email" aria-label="Email address" placeholder="name@halcyon.studio" class="flex-1" />
                    <XButton>Send invite</XButton>
                </div>
            </XSettingsSection>
            <XSettingsSection title="Members">
                <ul class="divide-y divide-border rounded-xl border border-border">
                    <li v-for="member in members" :key="member.email" class="flex items-center gap-3 px-4 py-2.5">
                        <XAvatar :name="member.name" :src="member.src" size="sm" decorative />
                        <span class="flex min-w-0 flex-1 flex-col">
                            <span class="truncate text-sm font-medium">{{ member.name }}</span>
                            <span class="truncate text-[0.8125rem] text-muted-foreground">{{ member.email }}</span>
                        </span>
                        <span class="hidden w-24 text-[0.8125rem] text-muted-foreground @lg:block">{{ member.seen }}</span>
                        <XBadge :tone="member.role === 'Member' ? 'neutral' : 'primary'">{{ member.role }}</XBadge>
                    </li>
                </ul>
            </XSettingsSection>
        </template>

        <template #billing>
            <XSettingsSection title="Pro, paid yearly" description="6 seats at $24 a seat a month. Renews on 15 Jan 2027 for $1,728.">
                <template #actions>
                    <XButton severity="neutral" scheme="outline">Change plan</XButton>
                </template>
            </XSettingsSection>
            <XSettingsSection title="Payment method" description="Visa ending 4242, expires 08/28.">
                <template #actions><XButton severity="neutral" scheme="outline">Replace card</XButton></template>
            </XSettingsSection>
            <XSettingsSection title="Invoices">
                <ul class="divide-y divide-border rounded-xl border border-border">
                    <li v-for="invoice in invoices" :key="invoice.date" class="flex items-center gap-3 px-4 py-3 text-sm">
                        <span class="w-28 shrink-0 text-muted-foreground">{{ invoice.date }}</span>
                        <span class="min-w-0 flex-1 truncate">{{ invoice.what }}</span>
                        <span class="font-medium tabular-nums">{{ invoice.amount }}</span>
                    </li>
                </ul>
            </XSettingsSection>
        </template>

        <template #appearance>
            <XSettingsSection title="Theme" description="Pick a look, or follow your device.">
                <XRadioCards v-model="theme" :options="themes" :columns="1" aria-label="Theme" class="@xl:grid-cols-3" />
            </XSettingsSection>
            <XSettingsSection title="Motion" description="How much the interface moves. Your device's reduced motion setting always wins.">
                <XRadioCards v-model="motion" :options="motions" :columns="1" aria-label="Motion" class="@2xl:grid-cols-3" />
            </XSettingsSection>
        </template>

        <template #shortcuts>
            <XSettingsSection>
                <div class="grid gap-4 @xl:grid-cols-2">
                    <div v-for="part in shortcuts" :key="part.group" class="overflow-hidden rounded-xl border border-border">
                        <p class="border-b border-border bg-muted/50 px-4 py-2.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">{{ part.group }}</p>
                        <dl class="divide-y divide-border">
                            <div v-for="[label, keys] in part.keys" :key="label" class="flex items-center gap-3 px-4 py-2.5 text-sm">
                                <dt class="flex-1">{{ label }}</dt>
                                <dd class="flex gap-1"><XKbd v-for="key in keys" :key="key">{{ key }}</XKbd></dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </XSettingsSection>
        </template>

        <template #footer="{ item }">
            <XSaveBar ref="bar" position="inline" :dirty="dirty" :saving="saving" @save="save" @discard="discard">
                <template #idle>{{ idle[item.id] ?? 'Changes here take effect straight away' }}</template>
            </XSaveBar>
        </template>

        <template #menu-footer>
            <span class="font-mono">/settings/{{ section }}</span>
            <span class="mt-1 block">Every section has its own link.</span>
        </template>
    </XSettingsDialog>
</template>
