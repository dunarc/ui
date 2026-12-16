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
