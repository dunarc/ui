<script setup lang="ts">
import { ref } from 'vue';
import { XRadioGroup } from '@/components/x/radio-group';

const plan = ref('yearly');

const plans = [
    { value: 'monthly', label: 'Monthly', description: 'Cancel at any time' },
    { value: 'yearly', label: 'Yearly', description: 'Two months free' },
];
</script>

<template>
    <div class="w-fit"><XRadioGroup v-model="plan" label="Plan" :options="plans" /></div>
</template>
