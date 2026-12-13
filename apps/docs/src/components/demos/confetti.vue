<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfetti } from '@/components/x/confetti';

const { fireFrom } = useXConfetti();
</script>

<template>
    <XButton @click="fireFrom($event.currentTarget)">Publish the shop</XButton>
</template>
