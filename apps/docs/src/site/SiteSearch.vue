<script setup lang="ts">
import { BookOpen, Palette } from '@lucide/vue';
import { XCommandPalette, type XCommandItem } from '@/components/x/command';
import { categories, components } from './catalog';
import { searching } from './search';

const items: XCommandItem[] = [
    { value: 'page-docs', label: 'Get started', group: 'Pages', icon: BookOpen, href: '/docs', keywords: 'install setup docs' },
    { value: 'page-themes', label: 'Theme editor', group: 'Pages', icon: Palette, href: '/themes', keywords: 'colour color font brand' },
    ...categories.flatMap(({ title, icon }) =>
        components.filter((component) => component.category === title).map((component) => ({ value: component.name, label: component.title, description: component.description, group: title, icon, href: component.href })),
    ),
];
</script>

<template>
    <XCommandPalette v-model:open="searching" :items="items" placeholder="Search components and pages" />
</template>
