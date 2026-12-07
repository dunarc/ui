<script setup lang="ts">
import { XAvatar, XAvatarGroup } from '@/components/x/avatar';

const people = [
    { name: 'Ada Lovelace' },
    { name: 'Grace Hopper' },
    { name: 'Alan Turing' },
    { name: 'Katherine Johnson' },
    { name: 'Emmy Noether' },
];
</script>

<template>
    <div class="flex flex-col items-center gap-8">
        <div class="flex items-center gap-4">
            <XAvatar v-for="size in ['xs', 'sm', 'md', 'lg', 'xl'] as const" :key="size" name="Ada Lovelace" :size="size" />
        </div>
        <div class="flex items-center gap-4">
            <XAvatar v-for="person in people" :key="person.name" colorful :name="person.name" />
        </div>
        <XAvatarGroup :people="people" :max="3" />
    </div>
</template>
