<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuRadio, XDropdownMenuSeparator } from '@/components/x/dropdown-menu';

const role = ref<'admin' | 'member'>('member');
const roles = [
    { value: 'admin' as const, label: 'Admin', description: 'Invites people, changes roles and edits the team. Sees every project.' },
    { value: 'member' as const, label: 'Member', description: 'Makes projects, and works on the ones the team shares or that they are on.' },
];

const team = ref('halcyon');
const teams = [
    { value: 'halcyon', label: 'Halcyon Studio', description: 'Owner · 8 members', avatar: { name: 'Halcyon Studio' }, shortcut: '⌃1' },
    { value: 'kofi', label: "Kofi's lab", description: 'Member · 3 members', avatar: { name: "Kofi's lab" }, shortcut: '⌃2' },
];
</script>

<template>
    <XDropdownMenu align="start">
        <template #trigger><XButton severity="secondary">Member</XButton></template>
        <XDropdownMenuRadio v-model="role" label="Role" :options="roles" />
        <XDropdownMenuSeparator />
        <XDropdownMenuItem danger>Remove from team…</XDropdownMenuItem>
    </XDropdownMenu>
    <XDropdownMenu align="start">
        <template #trigger><XButton severity="secondary">Switch team</XButton></template>
        <XDropdownMenuRadio v-model="team" label="Your teams" :options="teams" />
    </XDropdownMenu>
</template>
