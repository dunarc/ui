<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
import { people } from '../media';

const team = [
    { ...people.ada, role: 'Owner' },
    { ...people.tunde, role: 'Admin' },
];
</script>

<template>
    <XCard class="w-full max-w-md" title="Team" title-as="h3" description="People who can sign in.">
        <template #actions><XButton size="sm" severity="secondary">Invite</XButton></template>
        <ul class="flex flex-col gap-4 text-sm">
            <li v-for="person in team" :key="person.name" class="flex items-center gap-3">
                <XAvatar decorative size="sm" :name="person.name" :src="person.src" />
                <span class="flex-1">{{ person.name }}</span>
                <span class="text-muted-foreground">{{ person.role }}</span>
            </li>
        </ul>
        <template #footer>2 of 10 seats used</template>
    </XCard>
</template>
