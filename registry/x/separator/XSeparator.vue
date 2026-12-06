<script setup lang="ts">
import { Separator } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        orientation?: 'horizontal' | 'vertical';
        /** Text in the middle of the line, such as "or". */
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { orientation: 'horizontal' },
);
</script>

<template>
    <div v-if="label" :class="cn('x-separator flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border', props.class)">
        {{ label }}
    </div>
    <Separator v-else decorative :orientation="orientation" :class="cn('x-separator shrink-0 bg-border', orientation === 'vertical' ? 'h-auto w-px self-stretch' : 'h-px w-full', props.class)" />
</template>
