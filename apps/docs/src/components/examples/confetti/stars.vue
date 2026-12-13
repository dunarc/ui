<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireFrom } = useXConfetti();

/** Three quick bursts of gold stars that float instead of falling. */
function stars(button: EventTarget | null): void {
    const options = { shapes: ['star' as const], colors: ['#ffe400', '#ffbd00', '#e89400'], spread: 360, startVelocity: 20, gravity: 0, decay: 0.94, ticks: 60, scalar: 1.2 };

    for (const delay of [0, 120, 240]) {
        setTimeout(() => fireFrom(button, options), delay);
    }
}
</script>

<template>
    <XButton severity="secondary" @click="stars($event.currentTarget)">Five stars</XButton>
</template>
