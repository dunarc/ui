<script setup lang="ts">
import { FileText, Home, Settings, Users } from '@dunarc/icons';
import { ref } from 'vue';
import { XCard } from '@/components/x/card';
import { XNavMenu, type XNavIndicator, type XNavItem } from '@/components/x/nav-menu';
import { XThemeToggle, type XThemeReveal } from '@/components/x/theme-toggle';

defineProps<{ indicator: XNavIndicator; reveal: XThemeReveal }>();

const current = ref('https://example.com/invoices/sent');

const items: XNavItem[] = [
    { label: 'Home', href: 'https://example.com/', icon: Home },
    {
        label: 'Invoices',
        icon: FileText,
        children: [
            { label: 'Drafts', href: 'https://example.com/invoices/drafts' },
            { label: 'Sent', href: 'https://example.com/invoices/sent', badge: 4 },
            { label: 'Paid', href: 'https://example.com/invoices/paid' },
        ],
    },
    { label: 'Customers', href: 'https://example.com/customers', icon: Users },
    { label: 'Settings', href: 'https://example.com/settings', icon: Settings },
];
</script>

<!-- The menu and theme toggle, so the menu lines and the theme reveal show in the preview. -->
<template>
    <XCard title="Menu">
        <!-- Addresses on another site are plain links, so stopping the click keeps the preview here. A click only moves the current page. -->
        <XNavMenu :items="items" :current="current" :indicator="indicator" label="Example menu" @click.prevent @navigate="(item) => item.href && (current = item.href)" />
    </XCard>
    <XCard title="Appearance" description="Light, dark, or the same as your device.">
        <XThemeToggle :reveal="reveal" />
    </XCard>
</template>
