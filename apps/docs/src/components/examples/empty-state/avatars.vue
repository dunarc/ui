<script setup lang="ts">
import { UserPlus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';

const people = ['Ada Obi', 'Tunde Bello', 'Zainab Musa', 'Chidi Eze', 'Grace Cole', 'Femi Ade', 'Ngozi Udo', 'Sam Hart', 'Lara King'].map((name) => ({ name }));
</script>

<template>
    <XEmptyState
        :icon="UserPlus"
        :avatars="people"
        title="No team members yet"
        description="Invite the people you work with."
    >
        <template #action><XButton>Invite people</XButton></template>
    </XEmptyState>
</template>
