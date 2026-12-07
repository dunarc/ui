<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

withDefaults(
    defineProps<{
        /** From 1024px up. */
        columns?: number;
        /** From 640px to 1023px. Defaults to 2, or fewer when `columns` is. */
        tablet?: number;
        /** Below 640px. */
        mobile?: number;
        columnGap?: string;
        rowGap?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { columns: 2, mobile: 1, columnGap: '10px', rowGap: '10px' },
);
</script>

<template>
    <div
        :class="cn('x-grid-container grid grid-cols-[repeat(var(--x-mobile),minmax(0,1fr))] sm:grid-cols-[repeat(var(--x-tablet),minmax(0,1fr))] lg:grid-cols-[repeat(var(--x-columns),minmax(0,1fr))]', $props.class)"
        :style="{ '--x-mobile': mobile, '--x-tablet': tablet ?? Math.min(2, columns), '--x-columns': columns, columnGap, rowGap }"
    >
        <slot />
    </div>
</template>
