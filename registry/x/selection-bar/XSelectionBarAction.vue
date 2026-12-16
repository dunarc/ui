<script setup lang="ts">
import { ToolbarButton } from 'reka-ui';
import type { Component, HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';
import { xSelectionBarButton, xSelectionBarDanger } from './classes';

const props = defineProps<{
    /** Shown before the label. On phones the label hides and only the icon shows. */
    icon?: Component;
    /** Red, for an action such as Delete. */
    danger?: boolean;
    loading?: boolean;
    disabled?: boolean;
    class?: HTMLAttributes['class'];
}>();

defineSlots<{
    /** The label. */
    default?: () => unknown;
}>();
</script>

<template>
    <ToolbarButton as-child :disabled="disabled">
        <XButton size="sm" scheme="ghost" severity="neutral" :loading="loading" :disabled="disabled" :class="cn(xSelectionBarButton, danger && xSelectionBarDanger, icon && 'max-sm:w-control-sm max-sm:px-0', props.class)">
            <template v-if="icon" #leading><component :is="icon" class="size-4" aria-hidden="true" /></template>
            <span :class="icon && 'max-sm:sr-only'"><slot /></span>
        </XButton>
    </ToolbarButton>
</template>
