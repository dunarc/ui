<script setup lang="ts">
import { Inbox } from '@lucide/vue';
import type { Component, HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        /** Small line above the title. */
        eyebrow?: string;
        icon?: Component;
        /** default for a page, compact for a card, panel for a dashed box, widget for a small tile, fill for the full height. */
        variant?: 'default' | 'compact' | 'panel' | 'widget' | 'fill';
        align?: 'center' | 'start';
        class?: HTMLAttributes['class'];
    }>(),
    { icon: () => Inbox, variant: 'default', align: 'center' },
);

defineSlots<{ action?: () => unknown }>();

const variantClass = {
    default: 'px-5 py-16',
    compact: 'px-5 py-8',
    panel: 'rounded-card border border-dashed border-border-strong px-5 py-12',
    widget: 'gap-2 p-4',
    fill: 'h-full flex-1 px-5 py-8',
};
</script>

<template>
    <div :class="cn('x-empty-state flex flex-col justify-center gap-4', align === 'center' ? 'items-center text-center' : 'items-start', variantClass[variant], props.class)">
        <component :is="icon" v-if="variant === 'widget'" class="size-5 text-muted-foreground" :stroke-width="1.5" aria-hidden="true" />
        <span v-else class="flex size-12 items-center justify-center rounded-lg bg-muted text-muted-foreground" aria-hidden="true"><component :is="icon" class="size-5" :stroke-width="1.5" /></span>
        <div class="max-w-sm">
            <p v-if="eyebrow" class="mb-1 text-xs font-medium text-muted-foreground">{{ eyebrow }}</p>
            <p :class="cn('font-semibold', variant === 'default' || variant === 'fill' ? 'text-lg' : 'text-sm')">{{ title }}</p>
            <p v-if="description" class="mt-1 text-sm text-muted-foreground">{{ description }}</p>
        </div>
        <div v-if="$slots.action" class="flex flex-wrap justify-center gap-3"><slot name="action" /></div>
    </div>
</template>
