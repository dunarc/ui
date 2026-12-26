<script setup lang="ts">
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { suffix, symbol, word } from './logo';
</script>

<template>
    <RouterLink to="/" aria-label="DunarcUI" :class="cn('flex shrink-0 items-center gap-1.75 rounded-sm', focusClass, 'focus-visible:outline-offset-4')">
        <svg viewBox="9 8 47 48" class="h-6" fill="currentColor" aria-hidden="true"><path :d="symbol" /></svg>
        <svg viewBox="0 2 339 58" class="h-[0.96rem]" fill="none" stroke="currentColor" stroke-width="10" aria-hidden="true"><path :d="word" /><path :d="suffix" opacity=".6" /></svg>
    </RouterLink>
</template>
