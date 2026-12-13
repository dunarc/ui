<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { title: 'Welcome, Ngozi', text: 'Your shop is ready. Here are the two things most people do first.' },
    { target: '#shop-product', title: 'Add a product', text: 'A name, a price and a photo is enough to start selling.' },
    { title: 'You are all set', text: 'You can take this tour again from the help menu.' },
];

const { start } = useXTour();
</script>

<template>
    <XButton id="shop-product" @click="start('shop')">Add a product</XButton>
    <XTour id="shop" :steps="steps" />
</template>
