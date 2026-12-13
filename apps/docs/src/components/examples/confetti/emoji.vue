<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireFrom } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="fireFrom($event.currentTarget, { emoji: ['🎉', '🥳'], particleCount: 30 })">Party</XButton>
</template>
