<script setup lang="ts">
import { XButton } from '@/components/x/button';

const caption = 'row-start-2 text-xs text-muted-foreground';
</script>

<template>
    <div class="grid grid-cols-4 items-end justify-items-center gap-x-4 gap-y-2.5">
        <span :class="caption">xs</span>
        <span :class="caption">sm</span>
        <span :class="caption">md</span>
        <span :class="caption">lg</span>

        <XButton size="xs">Save</XButton>
        <XButton size="sm">Save</XButton>
        <XButton>Save</XButton>
        <XButton size="lg">Save</XButton>
    </div>
</template>
