<script setup lang="ts">
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { suffix, symbol, word } from './logo';
</script>

<template>
    <RouterLink to="/" aria-label="DunarcUI" :class="cn('flex shrink-0 items-center gap-2.5 rounded-sm', focusClass, 'focus-visible:outline-offset-4')">
        <svg viewBox="9 8 47 48" class="h-8.5 max-[22.25rem]:h-7.5" fill="currentColor" aria-hidden="true"><path :d="symbol" /></svg>
        <svg viewBox="0 2 339 58" class="h-5.5 max-[22.25rem]:h-5" fill="none" stroke="currentColor" stroke-width="10" aria-hidden="true"><path :d="word" /><path :d="suffix" opacity=".6" /></svg>
    </RouterLink>
</template>
