<script setup lang="ts">
import { floating } from '@/lib/preview';
import type { ProjectsIndexProps } from '@/types/projects';
import Floating from './frame/Floating.vue';
import Sidebar from './frame/Sidebar.vue';

/*
 * Only in the kit's own repo, to preview each layout with VITE_DASHBOARD_LAYOUT.
 * A new app gets the frame of the layout that was picked in this file's place.
 */
defineProps<{ views: ProjectsIndexProps['views'] }>();

defineSlots<{
    actions(): unknown;
    tools(): unknown;
    default(props: { tabs: 'pill' | 'underline' }): unknown;
}>();
</script>

<template>
    <component :is="floating ? Floating : Sidebar" :views>
        <template #actions><slot name="actions" /></template>
        <template #tools><slot name="tools" /></template>
        <template #default="{ tabs }"><slot :tabs /></template>
    </component>
</template>
