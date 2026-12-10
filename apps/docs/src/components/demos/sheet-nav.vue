<script setup lang="ts">
import { Bell, CreditCard, User, Users } from '@dunarc/icons';
import { ref } from 'vue';
import { XSheetNav } from '@/components/x/sheet-nav';

const section = ref('profile');

const items = [
    { value: 'profile', label: 'Profile', icon: User },
    { value: 'team', label: 'Team', icon: Users },
    { value: 'billing', label: 'Billing', icon: CreditCard },
    { value: 'alerts', label: 'Notifications', icon: Bell },
];
</script>

<template>
    <XSheetNav v-model="section" class="w-full max-w-sm" title="Settings" hint="Section" :items="items" />
</template>
