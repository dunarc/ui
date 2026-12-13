<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('profile');
const items = [
    { value: 'profile', label: 'Profile' },
    { value: 'team', label: 'Team' },
    { value: 'billing', label: 'Billing' },
    { value: 'notifications', label: 'Notifications' },
];
</script>

<template>
    <XTabs v-model="tab" class="w-full max-w-xl" :items="items" label="Settings" orientation="vertical" variant="ghost">
        <template #profile>Your name, photo and the email we write to.</template>
        <template #team>Who can see this workspace, and what they can change.</template>
        <template #billing>Your plan, your cards and past invoices.</template>
        <template #notifications>Which emails we send you, and how often.</template>
    </XTabs>
</template>
