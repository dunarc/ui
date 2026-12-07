<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
    <kbd :class="cn('x-kbd-group inline-flex items-center gap-1 font-sans', props.class)"><slot /></kbd>
</template>
