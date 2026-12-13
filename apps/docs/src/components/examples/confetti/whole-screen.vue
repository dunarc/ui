<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fire } = useXConfetti();
</script>

<template>
    <XButton severity="secondary" @click="fire()">Celebrate</XButton>
</template>
