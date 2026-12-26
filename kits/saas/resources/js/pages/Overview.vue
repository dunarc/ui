<script setup lang="ts">
import { overviewSummary } from '@/lib/summaries';
import { floating } from '@/lib/preview';
import type { OverviewProps } from '@/types/overview';
import Floating from './overview/Floating.vue';
import Sidebar from './overview/Sidebar.vue';

/*
 * Only in the kit's own repo, to preview each dashboard with VITE_DASHBOARD_LAYOUT.
 * A new app gets the overview of the layout that was picked in this file's place.
 */
defineOptions({
    layout: (props: OverviewProps) =>
        floating
            ? { title: props.greeting, summary: overviewSummary(props) }
            : { title: 'Overview' },
});

defineProps<OverviewProps>();
</script>

<template>
    <component :is="floating ? Floating : Sidebar" v-bind="$props" />
</template>
