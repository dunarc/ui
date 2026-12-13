<script setup lang="ts">
import { Messages } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
import { people as cast } from '../../media';

const people = Object.values(cast).slice(0, 9);
</script>

<template>
    <XEmptyState
        :icon="Messages"
        :avatars="people"
        avatar-layout="row"
        title="Start a conversation"
        description="Messages with your customers show up here."
    >
        <template #action><XButton>New message</XButton></template>
    </XEmptyState>
</template>
