<script setup lang="ts">
import { SliderRoot, SliderThumb, SliderTrack } from 'reka-ui';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const model = defineModel<number>({ required: true });

defineProps<{ label: string; max: number; unit: string; /** Background behind the handle. */ track: string; /** Color of the handle. */ thumb: string }>();
</script>

<template>
    <SliderRoot dir="ltr" class="relative flex h-5 w-full touch-none items-center" :model-value="[model]" :max="max" @update:model-value="model = $event?.[0] ?? 0">
        <SliderTrack class="h-3 w-full cursor-pointer rounded-pill" :style="{ background: track }" />
        <SliderThumb :aria-label="label" :aria-valuetext="`${Math.round(model)}${unit}`" :class="cn('block size-5 cursor-grab rounded-pill border-3 border-white ring-1 ring-black/25 active:cursor-grabbing', focusClass)" :style="{ background: thumb }" />
    </SliderRoot>
</template>
