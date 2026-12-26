<script setup lang="ts">
import { computed } from 'vue';
import { floating } from '@/lib/preview';
import AppFloating from './app/AppFloating.vue';
import AppSidebar from './app/AppSidebar.vue';

/*
 * Only in the kit's own repo, to preview each layout with VITE_DASHBOARD_LAYOUT.
 * A new app gets the layout that was picked in this file's place.
 */
const props = defineProps<{
    title?: string;
    summary?: string;
    trail?: { title: string; href: string }[];
}>();

const shown = computed(() =>
    floating ? props : { title: props.title, trail: props.trail },
);
</script>

<template>
    <component :is="floating ? AppFloating : AppSidebar" v-bind="shown">
        <slot />
    </component>
</template>
