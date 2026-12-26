<script setup lang="ts">
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { people } from '../../media';

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

const items: XActivity[] = [
    { id: 4, actor: people.grace, action: 'finished **Final files** in **Brand refresh**', at: ago(40) },
    { id: 3, actor: people.tunde, action: 'commented on **Mobile app v2**', comment: 'The beta build is up.', at: ago(130) },
    { id: 2, actor: people.ada, you: true, action: 'added 2 files to **Brand refresh**', at: ago(300) },
    { id: 1, actor: people.kelechi, action: 'moved **Lagos launch** to review', at: ago(1500) },
];
</script>

<template>
    <XActivityFeed :items="items" variant="list" class="w-full max-w-sm" />
</template>
