<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{
    /** The id of a field. Makes the text its label. */
    for?: string;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <component
        :is="props.for ? 'label' : 'span'"
        :for="props.for"
        :class="cn('x-button-group-text inline-flex shrink-0 items-center gap-2 rounded-lg border border-border bg-muted px-control-x text-sm whitespace-nowrap text-muted-foreground [&_svg]:size-control-icon', props.class)"
    >
        <slot />
    </component>
</template>
