<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireworks } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="fireworks()">Fireworks</XButton>
</template>
