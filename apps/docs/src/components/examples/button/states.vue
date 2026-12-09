<script setup lang="ts">
import { XButton } from '@/components/x/button';

// The hover, focus and pressed buttons wear those looks all the time, so they can be seen side by side.
const caption = 'text-xs text-muted-foreground';
</script>

<template>
    <div class="grid grid-cols-3 items-end justify-items-center gap-x-6 gap-y-2.5">
        <span :class="['row-start-2 mb-4', caption]">Normal</span>
        <span :class="['row-start-2 mb-4', caption]">Hover</span>
        <span :class="['row-start-2 mb-4', caption]">Focus</span>
        <span :class="['row-start-4', caption]">Pressed</span>
        <span :class="['row-start-4', caption]">Disabled</span>
        <span :class="['row-start-4', caption]">Loading</span>

        <XButton>Save</XButton>
        <XButton class="bg-primary-hover">Save</XButton>
        <XButton class="outline-2 outline-offset-2 outline-ring">Save</XButton>
        <XButton class="scale-[0.98] bg-primary-hover">Save</XButton>
        <XButton disabled>Save</XButton>
        <XButton loading>Save</XButton>
    </div>
</template>
