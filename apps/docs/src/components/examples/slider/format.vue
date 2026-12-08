<script setup lang="ts">
import { ref } from 'vue';
import { XSlider } from '@/components/x/slider';

const price = ref([150, 600]);
const discount = ref(0.15);
const radius = ref(16);
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-6">
        <XSlider
            v-model="price"
            label="Price"
            :max="1000"
            :step="10"
            :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
        />
        <XSlider
            v-model="discount"
            label="Discount"
            :max="1"
            :step="0.05"
            :format="{ style: 'percent' }"
        />
        <XSlider
            v-model="radius"
            label="Corners"
            :max="28"
            :format="(value) => `${value}px`"
        />
    </div>
</template>
