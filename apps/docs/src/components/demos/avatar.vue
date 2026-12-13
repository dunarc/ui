<script setup lang="ts">
import { XAvatar, XAvatarGroup } from '@/components/x/avatar';
import { people } from '../media';

// With no photo, an avatar shows the person's initials.
const names = ['Ada Okafor', 'Grace Nwosu', 'Tunde Bello', 'Chioma Eze', 'Zainab Musa'];
const team = [people.ada, people.tunde, people.grace, people.kelechi, people.chioma];
</script>

<template>
    <div class="flex flex-col items-center gap-8">
        <div class="flex items-center gap-4">
            <XAvatar v-for="size in ['xs', 'sm', 'md', 'lg', 'xl'] as const" :key="size" name="Ada Okafor" :src="people.ada.src" :size="size" />
        </div>
        <div class="flex items-center gap-4">
            <XAvatar v-for="name in names" :key="name" colorful :name="name" />
        </div>
        <XAvatarGroup :people="team" :max="3" />
    </div>
</template>
