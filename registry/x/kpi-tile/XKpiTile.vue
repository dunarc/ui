<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { XNumberTicker } from '@/components/x/number-ticker';
import { XSkeleton } from '@/components/x/skeleton';
import type { XKpiTrendValue } from './types';
import XKpiTrend from './XKpiTrend.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        label?: string;
        /** Text, a number, or money from the backend. */
        value?: string | number | { formatted: string } | null;
        /** Small line under the value. */
        hint?: string;
        trend?: XKpiTrendValue;
        icon?: Component;
        /** Hero is filled with the brand colour. Use one per row. */
        variant?: 'default' | 'hero';
        loading?: boolean;
        /** Shown when there is no value. */
        empty?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'default', empty: '—' },
);

defineSlots<{ label?: () => unknown; value?: () => unknown; footer?: () => unknown }>();
</script>

<template>
    <div
        :aria-busy="loading || undefined"
        :class="
            cn(
                'x-kpi-tile relative flex min-w-0 flex-col gap-3 rounded-card border p-5',
                variant === 'hero' ? 'border-transparent bg-primary text-primary-foreground' : 'border-card-border bg-card text-card-foreground',
                props.class,
            )
        "
    >
        <div class="flex items-start justify-between gap-3">
            <div :class="cn('min-w-0 text-sm font-medium', variant === 'default' && 'text-muted-foreground')"><slot name="label">{{ label }}</slot></div>
            <XIcon tone :icon="icon" v-if="icon" :class="cn('size-5 shrink-0', variant === 'default' && 'text-muted-foreground')" aria-hidden="true" />
        </div>
        <XSkeleton v-if="loading" :class="cn('h-8 w-28', variant === 'hero' && 'bg-primary-foreground/20')" />
        <div v-else class="[font-family:var(--heading-family,inherit)] text-2xl leading-8 font-semibold tracking-tight break-words"><slot name="value"><XNumberTicker :value="(typeof value === 'object' ? value?.formatted : value) ?? empty" /></slot></div>
        <div v-if="trend || hint" class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <XKpiTrend v-if="trend" :trend="trend" :plain="variant === 'hero'" />
            <span v-if="hint" :class="cn('text-xs', variant === 'default' && 'text-muted-foreground')">{{ hint }}</span>
        </div>
        <slot name="footer" />
    </div>
</template>
