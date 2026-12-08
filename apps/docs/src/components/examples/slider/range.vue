<script setup lang="ts">
import { ref } from 'vue';
import { XSlider } from '@/components/x/slider';

const guests = ref([20, 60]);
</script>

<template>
    <div class="w-full max-w-sm">
        <XSlider v-model="guests" label="Guests" :step="5" :min-gap="10" />
    </div>
</template>
