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
