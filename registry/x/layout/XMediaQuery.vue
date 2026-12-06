<script setup lang="ts">
import { useMediaQuery } from '@/components/x/lib/media';

const props = defineProps<{
    /** Smallest width that shows the content, such as 768px. */
    min?: string;
    /** Largest width that shows the content, such as 767px. */
    max?: string;
    orientation?: 'landscape' | 'portrait';
}>();

const matches = useMediaQuery(() =>
    ['all', props.min && `(min-width: ${props.min})`, props.max && `(max-width: ${props.max})`, props.orientation && `(orientation: ${props.orientation})`]
        .filter(Boolean)
        .join(' and '),
);
</script>

<template>
    <slot v-if="matches" />
</template>
