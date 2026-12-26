<script setup lang="ts">
import { ref } from 'vue';
import { XStepPlayer } from '@/components/x/step-player';

const step = ref(8);
</script>

<template>
    <XStepPlayer v-model="step" arrows :controls="false" :steps="14" class="w-auto" />
</template>
