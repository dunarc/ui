<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

withDefaults(defineProps<{ maxWidth?: string; align?: 'left' | 'center' | 'right'; class?: HTMLAttributes['class'] }>(), {
    maxWidth: '80rem',
    align: 'center',
});

const alignClass = { left: 'mr-auto', center: 'mx-auto', right: 'ml-auto' };
</script>

<template>
    <div :class="cn('x-max-width-container w-full', alignClass[align], $props.class)" :style="{ maxWidth }"><slot /></div>
</template>
