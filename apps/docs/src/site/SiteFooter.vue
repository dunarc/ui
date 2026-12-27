<script setup lang="ts">
import { focusClass } from '@/components/x/lib/control';
import { XLink } from '@/components/x/link';
import { legalPages } from '../legal/legal';
import { GITHUB, NPM } from './links';
import SiteLogo from './SiteLogo.vue';

const columns = [
    { title: 'Library', links: [{ label: 'Components', href: '/components' }, { label: 'Icons', href: '/icons' }, { label: 'Create', href: '/create' }, { label: 'Starter kits', href: '/starter-kits' }, { label: 'Forms and validation', href: '/docs/forms' }] },
    { title: 'Learn', links: [{ label: 'Get started', href: '/docs' }, { label: 'AI skills', href: '/docs/skills' }, { label: 'MCP server', href: '/docs/mcp' }, { label: 'Updating', href: '/docs/updating' }] },
    { title: 'Pricing and policies', links: [{ label: 'Pricing', href: '/pricing' }, ...legalPages.map(({ title, href }) => ({ label: title, href }))] },
    { title: 'Dunarc', links: [{ label: 'GitHub', href: GITHUB }, { label: 'npm', href: NPM }, { label: 'Licence (MIT)', href: `${GITHUB}/blob/main/LICENSE` }] },
];
</script>

<template>
    <footer class="border-t border-border">
        <div class="container-page flex flex-wrap gap-x-22 gap-y-10 py-12">
            <div class="flex flex-[1_1_16rem] flex-col items-start gap-3">
                <SiteLogo />
                <p class="text-[0.8125rem] text-muted-foreground">Made by Dunarc Global Limited.</p>
            </div>
            <nav v-for="column in columns" :key="column.title" :aria-label="column.title" class="flex flex-col gap-3 text-sm">
                <p class="font-semibold">{{ column.title }}</p>
                <XLink v-for="link in column.links" :key="link.label" :href="link.href" :external="link.href.startsWith('http')" :class="['rounded-sm text-muted-foreground transition-colors hover:text-foreground', focusClass]">{{ link.label }}</XLink>
            </nav>
        </div>
    </footer>
</template>
