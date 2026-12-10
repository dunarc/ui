<script setup lang="ts">
import { BookOpen, LayoutGrid, Palette } from '@dunarc/icons';
import { XCommandPalette, type XCommandItem } from '@/components/x/command';
import { installNames, installPath, installTitle } from '../docs/installs';
import { categories, components, guidePages } from './catalog';
import { searching } from './search';

const items: XCommandItem[] = [
    ...[{ title: 'Get started', href: '/docs' }, ...guidePages, ...installNames.map((name) => ({ title: installTitle(name), href: installPath(name) }))].map((page) => ({ value: page.href, label: page.title, group: 'Pages', icon: BookOpen, href: page.href, keywords: 'docs guide install setup' })),
    { value: 'page-icons', label: 'Icons', group: 'Pages', icon: LayoutGrid, href: '/icons', keywords: 'icon pack svg line duotone @dunarc/icons' },
    { value: 'page-icons-all', label: 'All icons', group: 'Pages', icon: LayoutGrid, href: '/icons/all', keywords: 'icon pack svg search browse download' },
    { value: 'page-create', label: 'Create', group: 'Pages', icon: Palette, href: '/create', keywords: 'theme editor colour color font brand preset new project' },
    ...categories.flatMap(({ title, icon }) =>
        components.filter((component) => component.category === title).map((component) => ({ value: component.name, label: component.title, description: component.description, group: title, icon, href: component.href })),
    ),
];
</script>

<template>
    <XCommandPalette v-model:open="searching" :items="items" placeholder="Search components and pages" />
</template>
