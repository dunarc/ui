<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        suggestions: string[];
        /** For screen readers. */
        label?: string;
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Suggestions' },
);

defineEmits<{ select: [suggestion: string] }>();
</script>

<template>
    <div v-if="suggestions.length" role="group" :aria-label="label" :class="cn('x-chat-suggestions flex flex-wrap gap-2 max-sm:-mx-1 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:p-1 max-sm:[scrollbar-width:none]', props.class)">
        <button
            v-for="suggestion in suggestions"
            :key="suggestion"
            type="button"
            :disabled="disabled"
            :class="cn('min-h-9 shrink-0 rounded-pill border border-border px-3.5 text-start text-[0.8125rem] font-medium transition-colors hover:bg-muted disabled:opacity-50 max-sm:min-h-10', focusClass)"
            @click="$emit('select', suggestion)"
        >
            {{ suggestion }}
        </button>
    </div>
</template>
