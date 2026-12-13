<script setup lang="ts">
import { UserPlus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
import { people as cast } from '../../media';

const people = Object.values(cast).slice(0, 9);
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
