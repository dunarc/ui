<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { typeSizes, typeTags, typeTones, typeWeights, type XTypeProps } from './variants';

const props = withDefaults(defineProps<XTypeProps & { class?: HTMLAttributes['class'] }>(), { size: 'h2', tone: 'default' });
</script>

<template>
    <component :is="as ?? typeTags[size]" :class="cn('x-heading', typeSizes[size], typeTones[tone], weight && typeWeights[weight], props.class)"><slot /></component>
</template>
