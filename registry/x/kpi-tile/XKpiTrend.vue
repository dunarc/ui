<script setup lang="ts">
import { Minus, TrendingDown, TrendingUp } from '@lucide/vue';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import type { XKpiTrendValue } from './types';

const props = defineProps<{ trend: XKpiTrendValue; /** Takes the colour around it, for a coloured tile. */ plain?: boolean; class?: HTMLAttributes['class'] }>();

const icons = { up: TrendingUp, down: TrendingDown, flat: Minus };
const good = computed(() => props.trend.good ?? props.trend.direction === 'up');
</script>

<template>
    <span :class="cn('x-kpi-trend inline-flex items-center gap-1.5 text-xs font-medium', !plain && (trend.direction === 'flat' ? 'text-muted-foreground' : good ? 'text-success-ink' : 'text-destructive-ink'), props.class)">
        <component :is="icons[trend.direction]" class="size-3.5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
        <span class="sr-only">{{ { up: 'Up', down: 'Down', flat: 'No change' }[trend.direction] }}</span>
        {{ trend.label }}
    </span>
</template>
