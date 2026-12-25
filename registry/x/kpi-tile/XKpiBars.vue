<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{ values: number[]; /** Takes the colour around it, for a coloured tile. */ plain?: boolean; class?: HTMLAttributes['class'] }>();

/** Each bar's height as a share of the tallest. An empty one keeps a sliver, so the row still reads as bars. */
const heights = computed(() => {
    const most = Math.max(...props.values, 0);

    return props.values.map((value) => (most > 0 ? Math.max(6, (Math.max(0, value) / most) * 100) : 6));
});
</script>

<template>
    <div :class="cn('x-kpi-bars flex h-8 items-end gap-0.75', props.class)" aria-hidden="true">
        <span
            v-for="(height, index) in heights"
            :key="index"
            :class="['flex-1 rounded-xs', plain ? 'bg-primary-foreground' : index === heights.length - 1 ? 'bg-primary' : 'bg-primary/20', plain && index < heights.length - 1 && 'opacity-35']"
            :style="{ height: `${height}%` }"
        />
    </div>
</template>
