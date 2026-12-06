<script setup lang="ts">
import { ScrollAreaCorner, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** Names the region for screen readers. */
        label: string;
        orientation?: 'vertical' | 'horizontal' | 'both';
        /** Give it a height, such as h-72. */
        class?: HTMLAttributes['class'];
    }>(),
    { orientation: 'vertical' },
);
</script>

<template>
    <ScrollAreaRoot type="hover" :class="cn('x-scroll-area relative overflow-hidden', props.class)">
        <ScrollAreaViewport tabindex="0" role="region" :aria-label="label" :class="cn('size-full rounded-[inherit]', focusClass, 'focus-visible:-outline-offset-2')"><slot /></ScrollAreaViewport>
        <template v-for="axis in ['vertical', 'horizontal'] as const" :key="axis">
            <ScrollAreaScrollbar
                v-if="orientation === axis || orientation === 'both'"
                :orientation="axis"
                :class="cn('z-10 flex touch-none p-0.5 select-none', axis === 'vertical' ? 'h-full w-2.5' : 'h-2.5 flex-col')"
            >
                <ScrollAreaThumb class="relative flex-1 rounded-full bg-border-strong" />
            </ScrollAreaScrollbar>
        </template>
        <ScrollAreaCorner />
    </ScrollAreaRoot>
</template>
