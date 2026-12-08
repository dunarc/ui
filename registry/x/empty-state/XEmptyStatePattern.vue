<script setup lang="ts">
import { useId } from 'vue';
import type { XEmptyStatePattern, XEmptyStateSize } from './types';

defineProps<{ pattern: Exclude<XEmptyStatePattern, 'none'>; size: XEmptyStateSize }>();

const id = useId();
const sizeClass = { sm: 'size-48', md: 'size-72', lg: 'size-108' };
const steps = [1, 2, 3, 4, 5, 6, 7, 8];
/** Filled squares of the grid, by column and row. */
const filled = [[5, 6], [6, 9], [9, 5], [10, 7], [4, 8], [8, 4], [11, 9], [7, 11]];
</script>

<!-- Fades out from the icon, and towards the text under it. -->
<template>
    <svg viewBox="0 0 384 384" :class="['pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-1/2 mask-circle mask-radial-closest-side mask-radial-from-20% mask-b-from-50% mask-b-to-80% fill-none stroke-border', sizeClass[size]]">
        <template v-if="pattern === 'circle'"><circle v-for="step in steps" :key="step" cx="192" cy="192" :r="step * 24 - 0.5" /></template>
        <template v-else-if="pattern === 'square'"><rect v-for="step in steps" :key="step" :x="192 - step * 24 + 0.5" :y="192 - step * 24 + 0.5" :width="step * 48 - 1" :height="step * 48 - 1" :rx="8 + step * 2" /></template>
        <template v-else>
            <pattern :id="id" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0.5H0.5V24" /></pattern>
            <rect width="384" height="384" :fill="`url(#${id})`" stroke="none" />
            <template v-if="pattern === 'grid-check'"><rect v-for="[column, row] in filled" :key="`${column}-${row}`" :x="column! * 24 + 1" :y="row! * 24 + 1" width="23" height="23" class="fill-muted stroke-none" /></template>
        </template>
    </svg>
</template>
