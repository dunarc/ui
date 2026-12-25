<script setup lang="ts">
import { XNavMenu, type XNavGroup } from '@/components/x/nav-menu';

const groups: XNavGroup[] = [
    {
        label: 'Pinned',
        items: [
            { label: 'Brand refresh', href: '/projects/HAL-142', color: '#1F6FCF' },
            { label: 'Mobile app v2', href: '/projects/HAL-139', color: '#00876C' },
            { label: 'Lagos launch', href: '/projects/HAL-137', color: '#C9541A' },
        ],
    },
    {
        label: 'Needs a look',
        items: [
            { label: 'Failed payments', href: '/admin/payments?status=failed', dot: 'var(--color-destructive)', badge: 3 },
            { label: 'Unconfirmed emails', href: '/admin/users?show=unconfirmed', dot: 'var(--color-border-strong)', badge: 41 },
        ],
    },
];
</script>

<template>
    <XNavMenu :groups="groups" current="/projects/HAL-139" label="Pinned projects and lists" class="w-64" />
</template>
