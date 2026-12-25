<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { inkClass } from '@/components/x/lib/tone';
import type { XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { XNumberTicker } from '@/components/x/number-ticker';
import { XSkeleton } from '@/components/x/skeleton';
import type { XKpiTrendValue } from './types';
import XKpiBars from './XKpiBars.vue';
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
        /** Small bars under the value, oldest first, such as the last 12 months. The last one takes the brand colour. */
        bars?: number[];
        /** Hero is filled with the brand colour. Use one per row. Inset sits inside a card, on the page colour without a border. */
        variant?: 'default' | 'hero' | 'inset';
        /** The number above the label, for small tiles that read as "14 Comments". */
        valueFirst?: boolean;
        /** Colours the number, such as `success` for rows that are ready. */
        tone?: XTone;
        loading?: boolean;
        /** Shown when there is no value. */
        empty?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'default', empty: '—', valueFirst: false, ...xConfig.components.kpiTile },
);

defineSlots<{ label?: () => unknown; value?: () => unknown; footer?: () => unknown }>();
</script>

<template>
    <div
        :aria-busy="loading || undefined"
        :class="
            cn(
                'x-kpi-tile relative flex min-w-0 flex-col gap-3 rounded-card border p-5',
                variant === 'hero' && 'border-transparent bg-primary text-primary-foreground',
                variant === 'default' && 'border-card-border bg-card text-card-foreground',
                variant === 'inset' && 'gap-0.5 rounded-xl border-transparent bg-background px-3.5 py-3 text-foreground',
                valueFirst && variant !== 'inset' && 'gap-1',
                props.class,
            )
        "
    >
        <div :class="cn('flex items-start justify-between gap-3', valueFirst && 'order-1')">
            <div :class="cn('min-w-0 text-sm font-medium', variant !== 'hero' && 'text-muted-foreground', variant === 'inset' && 'text-[0.8125rem] font-normal')"><slot name="label">{{ label }}</slot></div>
            <XIcon tone :icon="icon" v-if="icon" :class="cn('size-5 shrink-0', variant !== 'hero' && 'text-muted-foreground')" aria-hidden="true" />
        </div>
        <XSkeleton v-if="loading" :class="cn('h-8 w-28', variant === 'hero' && 'bg-primary-foreground/20', valueFirst && 'order-first')" />
        <div
            v-else
            :class="
                cn(
                    '[font-family:var(--heading-family,inherit)] text-2xl leading-8 font-semibold tracking-tight break-words',
                    variant === 'inset' && 'text-[1.375rem] leading-7 font-medium',
                    tone && variant !== 'hero' && inkClass[tone],
                    valueFirst && 'order-first',
                )
            "
        >
            <slot name="value"><XNumberTicker :value="(typeof value === 'object' ? value?.formatted : value) ?? empty" /></slot>
        </div>
        <XKpiBars v-if="bars?.length && !loading" :values="bars" :plain="variant === 'hero'" class="order-1" />
        <div v-if="trend || hint" class="order-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <XKpiTrend v-if="trend" :trend="trend" :plain="variant === 'hero'" />
            <span v-if="hint" :class="cn('text-xs', variant !== 'hero' && 'text-muted-foreground')">{{ hint }}</span>
        </div>
        <div v-if="$slots.footer" class="order-3"><slot name="footer" /></div>
    </div>
</template>
