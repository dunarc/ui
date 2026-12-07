<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { vTooltip } from '@/components/x/tooltip';
</script>

<template>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <XButton v-tooltip.left="'On the left'" severity="secondary">Left</XButton>
        <XButton v-tooltip.top="'On top'" severity="secondary">Top</XButton>
        <XButton v-tooltip.bottom="'Below'" severity="secondary">Bottom</XButton>
        <XButton v-tooltip.right="'On the right'" severity="secondary">Right</XButton>
    </div>
</template>
