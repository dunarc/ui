<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { title: 'Welcome to your stock room', text: 'Everything on your shelves, what is running low, and what to order next.', width: '36rem' },
    { target: '#stock-add', title: 'Add stock', text: 'Count what arrived, and the shelves update for everyone.' },
];

const { start } = useXTour();
</script>

<template>
    <XButton id="stock-add" @click="start('stock')">Add stock</XButton>
    <XTour id="stock" :steps="steps" :width="288" blur />
</template>
