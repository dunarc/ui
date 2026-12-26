<script setup lang="ts">
import { XSlideConfirm } from '@/components/x/slide-confirm';
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-4">
        <XSlideConfirm severity="danger" label="Slide to delete" />
        <XSlideConfirm severity="success" label="Slide to accept the order" />
    </div>
</template>
