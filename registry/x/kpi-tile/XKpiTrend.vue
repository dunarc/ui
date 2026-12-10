<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import type { XKpiTrendValue } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = defineProps<{ trend: XKpiTrendValue; /** Takes the colour around it, for a coloured tile. */ plain?: boolean; class?: HTMLAttributes['class'] }>();

const icons = { up: xIcons.trendUp, down: xIcons.trendDown, flat: xIcons.trendFlat };
const good = computed(() => props.trend.good ?? props.trend.direction === 'up');
</script>

<template>
    <span :class="cn('x-kpi-trend inline-flex items-center gap-1.5 text-xs font-medium', !plain && (trend.direction === 'flat' ? 'text-muted-foreground' : good ? 'text-success-ink' : 'text-destructive-ink'), props.class)">
        <XIcon :icon="icons[trend.direction]" class="size-3.5 shrink-0" aria-hidden="true" />
        <span class="sr-only">{{ { up: 'Up', down: 'Down', flat: 'No change' }[trend.direction] }}</span>
        {{ trend.label }}
    </span>
</template>
