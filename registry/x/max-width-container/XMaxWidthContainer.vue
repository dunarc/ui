<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** Ignored up to 500px wide, where the content fills the screen. */
        maxWidth?: string;
        alignment?: 'left' | 'center' | 'right';
        class?: HTMLAttributes['class'];
    }>(),
    { maxWidth: '100%', alignment: 'center' },
);

const alignmentClass = { left: 'mr-auto', center: 'mx-auto', right: 'ml-auto' };
</script>

<template>
    <div :class="cn('x-max-width-container relative w-full min-[501px]:max-w-(--x-max-width)', alignmentClass[alignment], props.class)" :style="{ '--x-max-width': maxWidth }"><slot /></div>
</template>
