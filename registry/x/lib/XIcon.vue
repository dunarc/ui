<script setup lang="ts">
import { isDunarcIcon } from '@dunarc/icons';
import { computed } from 'vue';
import type { Component } from 'vue';
import { xConfig } from '@/components/x/config';
import { xIcons } from './icons';
import type { XIconName } from './icons';

const props = defineProps<{
    /** What the icon means, such as close or success. config.ts decides which icon that draws. */
    name?: XIconName;
    /** An icon to draw in place of the one for name, such as one passed in by the app. */
    icon?: Component;
    /** Lets this icon turn duotone when the project's style is duotone. Only for bigger icons. */
    tone?: boolean;
    /** Added to the project's stroke width, for marks that must stay bolder, such as a checkbox tick. */
    strokeExtra?: number;
}>();

const drawn = computed(() => props.icon ?? (props.name ? xIcons[props.name] : undefined));

// Other sets may not know these props, so they get only the stroke width.
const extra = computed(() => (props.tone && xConfig.icons.style === 'duotone' && isDunarcIcon(drawn.value) ? { duotone: true } : {}));
</script>

<template>
    <component :is="drawn" v-if="drawn" :stroke-width="xConfig.icons.strokeWidth + (strokeExtra ?? 0)" v-bind="extra" aria-hidden="true" />
</template>
