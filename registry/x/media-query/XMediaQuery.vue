<script setup lang="ts">
import { useMediaQuery } from '@/components/x/lib/media';

const props = defineProps<{
    /** Smallest width that shows the content, such as 768px. */
    min?: string;
    /** Largest width that shows the content, such as 767px. */
    max?: string;
    /** One exact width. Replaces `min` and `max`. */
    exact?: string;
    orientation?: 'landscape' | 'portrait';
}>();

const matches = useMediaQuery(() =>
    ['all', ...(props.exact ? [`(width: ${props.exact})`] : [props.min && `(min-width: ${props.min})`, props.max && `(max-width: ${props.max})`]), props.orientation && `(orientation: ${props.orientation})`]
        .filter(Boolean)
        .join(' and '),
);
</script>

<template>
    <slot v-if="matches" />
</template>
