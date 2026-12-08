<script setup lang="ts">
import { MessagesSquare } from '@lucide/vue';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';

const people = ['Ada Obi', 'Tunde Bello', 'Zainab Musa', 'Chidi Eze', 'Grace Cole', 'Femi Ade', 'Ngozi Udo', 'Sam Hart', 'Lara King'].map((name) => ({ name }));
</script>

<template>
    <XEmptyState
        :icon="MessagesSquare"
        :avatars="people"
        avatar-layout="row"
        title="Start a conversation"
        description="Messages with your customers show up here."
    >
        <template #action><XButton>New message</XButton></template>
    </XEmptyState>
</template>
