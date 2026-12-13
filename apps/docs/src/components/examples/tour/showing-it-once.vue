<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [{ target: '#once-inbox', title: 'Your inbox', text: 'New orders land here first.' }];
const { start, reset } = useXTour();

function again(): void {
    reset('inbox');
    start('inbox');
}
</script>

<template>
    <div class="flex flex-wrap gap-2">
        <XButton id="once-inbox" severity="secondary">Inbox</XButton>
        <XButton severity="secondary" @click="start('inbox')">Start</XButton>
        <XButton severity="secondary" @click="again">Show it again</XButton>
    </div>
    <XTour id="inbox" :steps="steps" once />
</template>
