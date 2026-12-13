<script setup lang="ts">
import { XNavMenu } from '@/components/x/nav-menu';
import type { XNavGroup, XNavIndicator, XNavItem } from '@/components/x/nav-menu';

/** The sidebar's links. A nav menu with the sidebar's defaults, kept so older code still works. */
defineProps<{
    groups: XNavGroup[];
    current: string;
    /** Icons only. */
    collapsed?: boolean;
    label: string;
    indicator?: XNavIndicator;
    branches?: 'all' | 'current';
}>();

defineEmits<{ navigate: [item: XNavItem] }>();

defineSlots<{ action?: (props: { item: XNavItem }) => unknown }>();
</script>

<template>
    <XNavMenu :groups="groups" :current="current" :collapsed="collapsed" :label="label" :indicator="indicator" :branches="branches" @navigate="$emit('navigate', $event)">
        <template v-if="$slots.action" #action="{ item }"><slot name="action" :item="item" /></template>
    </XNavMenu>
</template>
