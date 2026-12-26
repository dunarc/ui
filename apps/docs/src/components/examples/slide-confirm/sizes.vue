<script setup lang="ts">
import { XSlideConfirm } from '@/components/x/slide-confirm';
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-4">
        <XSlideConfirm size="sm" label="Slide to unlock" />
        <XSlideConfirm size="lg" label="Slide to start the ride" />
    </div>
</template>
