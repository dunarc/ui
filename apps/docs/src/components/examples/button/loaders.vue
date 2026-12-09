<script setup lang="ts">
import { XButton } from '@/components/x/button';

const caption = 'text-xs text-muted-foreground';
</script>

<template>
    <div class="grid grid-cols-3 items-end justify-items-center gap-x-6 gap-y-2.5">
        <span :class="['row-start-2 mb-4', caption]">Ring</span>
        <span :class="['row-start-2 mb-4', caption]">Dots</span>
        <span :class="['row-start-2 mb-4', caption]">Bars</span>
        <span :class="['row-start-4', caption]">Spokes</span>
        <span :class="['row-start-4', caption]">Pulse</span>
        <span :class="['row-start-4', caption]">Bounce</span>

        <XButton loading loader="ring">Save</XButton>
        <XButton loading loader="dots">Save</XButton>
        <XButton loading loader="bars">Save</XButton>
        <XButton loading loader="spokes">Save</XButton>
        <XButton loading loader="pulse">Save</XButton>
        <XButton loading loader="bounce">Save</XButton>
    </div>
</template>
