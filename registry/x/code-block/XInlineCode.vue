<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
    <code :class="cn('x-inline-code rounded-sm border border-border bg-muted box-decoration-clone px-1.5 py-0.5 font-mono text-[0.875em] leading-none text-foreground', props.class)"><slot /></code>
</template>
