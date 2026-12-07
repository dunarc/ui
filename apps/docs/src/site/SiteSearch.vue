<script setup lang="ts">
import { BookOpen, Palette } from '@lucide/vue';
import { XCommandPalette, type XCommandItem } from '@/components/x/command';
import { categories, components, docsPages } from './catalog';
import { searching } from './search';

const items: XCommandItem[] = [
    ...docsPages.map((page) => ({ value: page.href, label: page.title, group: 'Pages', icon: BookOpen, href: page.href, keywords: 'docs guide install setup' })),
    { value: 'page-themes', label: 'Theme editor', group: 'Pages', icon: Palette, href: '/themes', keywords: 'colour color font brand' },
    ...categories.flatMap(({ title, icon }) =>
        components.filter((component) => component.category === title).map((component) => ({ value: component.name, label: component.title, description: component.description, group: title, icon, href: component.href })),
    ),
];
</script>

<template>
    <XCommandPalette v-model:open="searching" :items="items" placeholder="Search components and pages" />
</template>
