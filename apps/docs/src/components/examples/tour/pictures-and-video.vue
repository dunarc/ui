<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    {
        title: 'Invoices, start to finish',
        text: 'A minute on the screens you will use most.',
        video: [
            { src: '/media/tour/glide.av1.mp4', type: 'video/mp4; codecs=av01.0.08M.08' },
            { src: '/media/tour/glide.mp4', type: 'video/mp4' },
        ],
        poster: '/media/tour/glide.jpg',
    },
    {
        title: 'Tips where you need them',
        text: 'Dots mark what is new. Press one to read about it.',
        image: { src: '/media/tour/hints.jpg', alt: 'An orders table with a tip open beside the Status filter' },
    },
];

const { start } = useXTour();
</script>

<template>
    <XButton @click="start('whats-new')">See what is new</XButton>
    <XTour id="whats-new" :steps="steps" />
</template>
