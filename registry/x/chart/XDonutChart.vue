<script setup lang="ts">
import { VisDonut, VisDonutSelectors, VisSingleContainer, VisTooltip } from '@unovis/vue';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { useMediaQuery } from '@/components/x/lib/media';
import { cn } from '@/components/x/lib/utils';
import { foldItems, formatNumber, seriesColors } from './scale';
import { tooltipCard } from './tooltip';
import type { XChartItem } from './types';
import XChartFrame from './XChartFrame.vue';

const props = withDefaults(
    defineProps<{
        items: XChartItem[];
        /** What the chart shows, for screen readers. */
        label: string;
        size?: number;
        /** Beyond this, the rest become "Other". */
        max?: number;
        format?: (value: number) => string;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 200, max: 6, format: formatNumber },
);

defineSlots<{ /** The middle. Shows the total by default. */ default?: (props: { total: number }) => unknown }>();

const still = useMediaQuery('(prefers-reduced-motion: reduce)');
const parts = computed(() => {
    const items = foldItems(props.items, props.max);
    const colors = seriesColors(items);

    return items.map((item, index) => ({ ...item, color: colors[index]! }));
});
const total = computed(() => props.items.reduce((sum, item) => sum + item.value, 0));
const share = (value: number): string => `${total.value ? Math.round((value / total.value) * 100) : 0}%`;
const triggers = { [VisDonutSelectors.segment]: (segment: { data: XChartItem & { color: string } }) => tooltipCard(segment.data.label, [{ label: share(segment.data.value), value: props.format(segment.data.value), color: segment.data.color }]) };
</script>

<template>
    <div :class="cn('flex flex-wrap items-center justify-center gap-6', props.class)">
        <div class="relative shrink-0" :style="{ width: `${size}px` }">
            <XChartFrame :label="label" :height="size" :legend="[]" :head="['', 'Amount', 'Share']" :rows="parts.map((part) => [part.label, format(part.value), share(part.value)])">
                <VisSingleContainer :data="parts" :height="size" :duration="still ? 0 : 400">
                    <VisDonut :value="(part: XChartItem) => part.value" :color="(part: XChartItem) => part.color!" :arc-width="22" :pad-angle="0.02" :corner-radius="3" :sort-function="() => 0" />
                    <VisTooltip :triggers="triggers" />
                </VisSingleContainer>
            </XChartFrame>
            <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-8 text-center" aria-hidden="true"><slot :total="total"><span class="text-xl font-semibold tabular-nums">{{ format(total) }}</span><span class="text-xs text-muted-foreground">Total</span></slot></div>
        </div>
        <ul class="flex min-w-40 flex-1 flex-col gap-2 text-sm" aria-hidden="true">
            <li v-for="part in parts" :key="part.label" class="flex items-center gap-2.5"><span class="size-2.5 shrink-0 rounded-[0.1875rem]" :style="{ backgroundColor: part.color }" /><span class="min-w-0 flex-1 truncate text-muted-foreground">{{ part.label }}</span><span class="font-medium tabular-nums">{{ format(part.value) }}</span></li>
        </ul>
    </div>
</template>
