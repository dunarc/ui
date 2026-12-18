<script setup lang="ts">
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { people } from '../../media';

const hour = 60 * 60_000;
const ago = (hours: number) => new Date(Date.now() - hours * hour);

const items: XActivity[] = [
    {
        id: 5,
        actor: people.tunde,
        action: 'mentioned you in **Mobile app v2**',
        badge: 'Mentions you',
        highlight: true,
        comment: '@[Ada Okafor](1) the beta build is up. Can you sign off the onboarding copy by Thursday?',
        at: ago(0.2),
    },
    { id: 4, actor: people.ada, you: true, action: 'moved **Brand refresh** to review', at: ago(0.5) },
    { id: 3, actor: people.grace, action: 'created **Lagos launch**', at: ago(26) },
    { id: 2, actor: people.kelechi, action: 'added 3 files to **Brand refresh**', at: ago(28) },
    { id: 1, actor: people.ada, you: true, action: 'finished **Final logo files**', at: ago(80) },
];
</script>

<template>
    <XActivityFeed :items="items" group-by-day class="w-full max-w-lg" />
</template>
