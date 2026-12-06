<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** What is showing now, such as "December 2026". */
        value: string;
        previousLabel?: string;
        nextLabel?: string;
        previousDisabled?: boolean;
        nextDisabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { previousLabel: 'Previous', nextLabel: 'Next' },
);

const emit = defineEmits<{ previous: []; next: [] }>();

const stepClass = 'h-full w-control-sm rounded-[calc(var(--radius)-0.25rem)] bg-card text-foreground hover:bg-card focus-visible:-outline-offset-2';
</script>

<template>
    <div :class="cn('x-value-stepper flex h-control items-center gap-1 rounded-lg bg-muted p-1', props.class)">
        <XButton icon severity="neutral" :class="stepClass" :disabled="previousDisabled" :aria-label="previousLabel" @click="emit('previous')">
            <slot name="previous"><ChevronLeft class="size-4" :stroke-width="1.5" /></slot>
        </XButton>
        <span class="min-w-0 flex-1 truncate px-2 text-center text-sm tabular-nums" aria-live="polite">{{ value }}</span>
        <XButton icon severity="neutral" :class="stepClass" :disabled="nextDisabled" :aria-label="nextLabel" @click="emit('next')">
            <slot name="next"><ChevronRight class="size-4" :stroke-width="1.5" /></slot>
        </XButton>
    </div>
</template>
