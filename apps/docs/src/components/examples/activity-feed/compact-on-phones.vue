<script setup lang="ts">
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { people } from '../../media';

const hour = 60 * 60_000;
const ago = (hours: number) => new Date(Date.now() - hours * hour);

const mobile = { label: 'Mobile app v2', href: '#', color: '#00a888' };
const brand = { label: 'Brand refresh', href: '#', color: '#257de0' };

const items: XActivity[] = [
    {
        id: 4,
        actor: people.tunde,
        action: 'mentioned you',
        badge: 'Mentions you',
        highlight: true,
        comment: '@[Ada Okafor](1) the beta build is up. Can you sign off the onboarding copy by Thursday?',
        context: mobile,
        at: ago(0.2),
    },
    { id: 3, actor: people.grace, action: 'moved it to **Review**', context: brand, at: ago(0.3) },
    {
        id: 2,
        actor: people.kelechi,
        action: 'added 3 files',
        files: [
            { name: 'logo-final.svg', href: '#', size: '18 KB' },
            { name: 'logo-mono.svg', href: '#', size: '14 KB' },
            { name: 'favicon-32.png', href: '#', size: '3 KB' },
        ],
        context: brand,
        at: ago(2),
    },
    { id: 1, actor: people.ada, you: true, action: 'finished **Beta to 50 testers**', context: mobile, at: ago(26) },
];
</script>

<template>
    <XActivityFeed :items="items" variant="compact" group-by-day class="w-full max-w-sm" />
</template>
