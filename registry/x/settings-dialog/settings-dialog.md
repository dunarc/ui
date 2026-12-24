# XSettingsDialog, XSettingsSection

A large settings dialog with a side menu, one section at a time, and a footer for saving. The menu has a search box, labelled groups and badges, and each section can have its own address, so a link opens the dialog on that section and the back button steps through the ones you visited. On phones it fills the screen, with the menu first and a back button on each section.

```vue
<script setup lang="ts">
import { Bell, Keyboard, Palette, Shield, User } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import { XSettingsDialog, type XSettingsGroup } from '@/components/x/settings-dialog';
import Appearance from './Settings/Appearance.vue';
import Notifications from './Settings/Notifications.vue';
import Profile from './Settings/Profile.vue';
import Security from './Settings/Security.vue';
import Shortcuts from './Settings/Shortcuts.vue';

const props = defineProps<{ section: string }>();

const groups: XSettingsGroup[] = [
    {
        label: 'Account',
        items: [
            { id: 'profile', label: 'Profile', description: 'How you appear to your team.', icon: User, href: '/settings/profile' },
            { id: 'security', label: 'Security', description: 'Your password, two-factor sign-in and devices.', icon: Shield, href: '/settings/security', keywords: ['password', 'two-factor'] },
            { id: 'notifications', label: 'Notifications', description: 'Choose what reaches you, and where.', icon: Bell, href: '/settings/notifications', keywords: ['email'] },
        ],
    },
    {
        label: 'Preferences',
        items: [
            { id: 'appearance', label: 'Appearance', description: 'How the app looks on this device.', icon: Palette, href: '/settings/appearance', keywords: ['theme', 'dark', 'motion'] },
            { id: 'shortcuts', label: 'Shortcuts', description: 'Move around without the mouse.', icon: Keyboard, href: '/settings/shortcuts' },
        ],
    },
];

const open = ref(true);
const section = ref(props.section);

watch(section, (id) => id !== props.section && router.get(`/settings/${id}`, {}, { preserveState: true, preserveScroll: true }));
watch(() => props.section, (id) => (section.value = id));
watch(open, (isOpen) => isOpen || router.visit('/dashboard'));
</script>

<template>
    <XSettingsDialog v-model:open="open" v-model:section="section" :groups="groups">
        <template #profile><Profile /></template>
        <template #security><Security /></template>
        <template #notifications><Notifications /></template>
        <template #appearance><Appearance /></template>
        <template #shortcuts><Shortcuts /></template>
    </XSettingsDialog>
</template>
```

Each section is drawn by the slot named after its `id`. Sections without a slot of their own go to the default slot, which gets the `item`. One route serves every section:

```php
Route::get('/settings/{section?}', fn (?string $section = null) => Inertia::render('Settings', ['section' => $section ?? '']))
    ->whereIn('section', ['profile', 'security', 'notifications', 'appearance', 'shortcuts'])
    ->name('settings');
```

Without a section, a computer shows the first one and a phone shows the menu.

## XSettingsDialog

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model:open` | Whether it shows. The `trigger` slot takes a button that opens it | `false` |
| `v-model:section` | The `id` of the section that shows | the first section |
| `groups` | The sections, in labelled groups. See below | |
| `title` | Names the dialog, above the menu | `Settings` |
| `search` | A search box above the menu, which finds sections by label, description and keywords | `true` |
| `search-text`, `empty-text` | The search box's label, and what it says when nothing matches | `Search settings`, `No settings match` |
| `close-text`, `back-text` | Names the close button, and the button that goes back to the menu on phones | `Close settings`, `All settings` |
| `dirty` | There are unsaved changes. The dialog stays open and on this section, and sends `blocked` instead | `false` |
| `persistent` | Only your own buttons can close it. Use while something is saving | `false` |

The `footer` slot adds a row under every section, such as an inline [XSaveBar](/components/save-bar), and gets the `item` so it can change with the section. The `menu-footer` slot goes under the menu, such as the app's version. The area under the title is a container, so a section can lay out by its own width, with classes such as `@xl:grid-cols-2`, and not by the window's. Set the words, and whether there is a search, with `settingsDialog` in `config.ts`.

## Sections

| Field | Purpose |
| --- | --- |
| `id` | Names the section. It is the value of `v-model:section`, and the name of its slot |
| `label` | In the menu, and as the section's title |
| `description` | One line under the title |
| `icon` | Beside the label in the menu |
| `href` | The section's own address. A plain click only changes the section, and ⌘ or Ctrl opens the link in a new tab |
| `badge`, `badge-tone` | A small number or word after the label, such as a member count or the plan |
| `keywords` | More words that find the section, such as "password" for Security |

## XSettingsSection

| Prop | Purpose |
| --- | --- |
| `title` | Names the part, such as Password or Linked accounts |
| `description` | One line under the title. The `description` slot takes links too |

Inside a section, each XSettingsSection is one part, with a line between them. The `actions` slot puts buttons beside the title, such as "Change password", and they move under it when there is no room.

## Saving changes

Pass `dirty` while a form has changes, and put an inline XSaveBar in the footer. The dialog then stays open and on the section: Escape, the close button and the menu send `blocked`, and `nudge()` points at the bar. Sections that save as soon as something changes, such as Notifications here, show a quiet line in the bar's `idle` slot instead.

```vue
<script setup lang="ts">
import { Bell, User } from '@dunarc/icons';
import { computed, reactive, ref, useTemplateRef } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XSaveBar } from '@/components/x/save-bar';
import { XSettingsDialog, XSettingsSection, type XSettingsGroup } from '@/components/x/settings-dialog';
import { XSwitch } from '@/components/x/switch';

const groups: XSettingsGroup[] = [
    {
        label: 'Account',
        items: [
            { id: 'profile', label: 'Profile', description: 'How you appear to your team.', icon: User },
            { id: 'notifications', label: 'Notifications', description: 'Choose what reaches you, and where.', icon: Bell, keywords: ['email'] },
        ],
    },
];

const open = ref(false);
const section = ref('profile');

const saved = ref({ name: 'Ada Okafor', title: 'Founder' });
const profile = reactive({ ...saved.value });
const saving = ref(false);
const dirty = computed(() => profile.name !== saved.value.name || profile.title !== saved.value.title);
const bar = useTemplateRef('bar');

const emails = reactive({ mentions: true, comments: true, summary: false });

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    saved.value = { ...profile };
    saving.value = false;
}
</script>

<template>
    <XSettingsDialog v-model:open="open" v-model:section="section" :groups="groups" :dirty="dirty" @blocked="bar?.nudge()">
        <template #trigger><XButton severity="neutral" scheme="outline">Open settings</XButton></template>

        <template #profile>
            <XSettingsSection>
                <div class="grid gap-4 @xl:grid-cols-2">
                    <XInput v-model="profile.name" label="Full name" />
                    <XInput v-model="profile.title" label="Job title" />
                </div>
            </XSettingsSection>
        </template>

        <template #notifications>
            <XSettingsSection title="Emails" description="What we send you, apart from security notices.">
                <XSwitch v-model="emails.mentions" label="Someone mentions me" reverse />
                <XSwitch v-model="emails.comments" label="New comments on my projects" reverse />
                <XSwitch v-model="emails.summary" label="A summary every morning" reverse />
            </XSettingsSection>
        </template>

        <template #footer="{ item }">
            <XSaveBar ref="bar" position="inline" :dirty="dirty" :saving="saving" @save="save" @discard="Object.assign(profile, saved)">
                <template #idle>{{ item.id === 'profile' ? 'Saved to your account' : 'Changes save as you make them' }}</template>
            </XSaveBar>
        </template>
    </XSettingsDialog>
</template>
```

## Parts of a section

Security has several parts, each with its own buttons. The last part has no line under it.

```vue
<script setup lang="ts">
import { Shield } from '@dunarc/icons';
import { ref } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XSettingsDialog, XSettingsSection } from '@/components/x/settings-dialog';

const open = ref(false);
const groups = [{ items: [{ id: 'security', label: 'Security', description: 'Your password, two-factor sign-in and devices.', icon: Shield }] }];
</script>

<template>
    <XSettingsDialog v-model:open="open" :groups="groups" :search="false">
        <template #trigger><XButton severity="neutral" scheme="outline">Open security</XButton></template>

        <template #security>
            <XSettingsSection title="Password" description="Last changed on 2 Sep 2026.">
                <template #actions><XButton severity="neutral" scheme="outline">Change password</XButton></template>
            </XSettingsSection>
            <XSettingsSection title="Two-factor sign-in" description="A code from your authenticator app for each new device.">
                <template #actions>
                    <XBadge tone="success">On</XBadge>
                    <XButton severity="neutral" scheme="ghost">Make new recovery codes</XButton>
                </template>
            </XSettingsSection>
            <XSettingsSection title="Delete my account" description="Your projects stay with the team.">
                <template #actions><XButton severity="danger" scheme="outline">Delete account</XButton></template>
            </XSettingsSection>
        </template>
    </XSettingsDialog>
</template>
```

## Accessibility

The dialog is named by its title, and the menu is a navigation landmark with the current section marked. The arrow keys, Home and End move through the menu. In the search box, the down arrow goes to the results, Enter opens the first one, and Escape empties the search before it closes anything. Each section is a region named by its title, and each XSettingsSection is a group named by its own. On opening, focus goes to the current section in the menu, or on a phone to the back button. When a phone opens a section, focus goes to its back button, and back on the menu it returns to that section.

## Motion

The dialog opens like [XDialog](/components/dialog), springing into place when the `motion` setting is `full`. In the side menu, the current section's highlight glides to the one you pick, and a softer one follows the pointer. With `none`, or when the visitor asks for reduced motion, it appears at once and nothing glides. See [Project settings](/docs/settings#motion).
