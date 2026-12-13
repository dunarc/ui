<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { sideCannons } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="sideCannons()">Side cannons</XButton>
</template>
