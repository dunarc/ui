<script setup lang="ts">
import { FileText, LayoutDashboard, Settings, Users } from '@dunarc/icons';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XSidebar, type XNavGroup } from '@/components/x/sidebar';
import { XHeading, XText } from '@/components/x/typography';

const groups: XNavGroup[] = [
    {
        items: [
            { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
            { label: 'Invoices', href: '/invoices', icon: FileText, badge: 4 },
            { label: 'Customers', href: '/customers', icon: Users },
        ],
    },
    {
        label: 'Account',
        items: [
            {
                label: 'Settings',
                icon: Settings,
                children: [
                    { label: 'Profile', href: '/settings/profile' },
                    { label: 'Team', href: '/settings/team' },
                ],
            },
        ],
    },
];
</script>

<template>
    <XSidebar :groups="groups" current="/dashboard" label="Example menu">
        <template #logo="{ collapsed }">
            <span class="text-lg font-semibold">{{ collapsed ? 'A' : 'Acme' }}</span>
        </template>
        <template #header><XBreadcrumb :items="[{ title: 'Home', href: '#' }, { title: 'Dashboard' }]" /></template>
        <XHeading size="h2">Dashboard</XHeading>
        <XText tone="muted">Your page goes here. The button above opens and closes the menu.</XText>
    </XSidebar>
</template>
