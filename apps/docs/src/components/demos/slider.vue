<script setup lang="ts">
import { ref } from 'vue';
import { XSlider } from '@/components/x/slider';

const volume = ref(60);
const price = ref([150, 600]);
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-8">
        <XSlider
            v-model="volume"
            label="Volume"
            :format="(value) => `${value}%`"
        />
        <XSlider
            v-model="price"
            label="Price"
            :max="1000"
            :step="10"
            :min-gap="50"
            :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
        />
    </div>
</template>
