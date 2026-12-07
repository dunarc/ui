<script setup lang="ts">
import { ref } from 'vue';
import { XNumberField } from '@/components/x/number-field';

const quantity = ref<number | null>(2);
const discount = ref<number | null>(0.15);
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XNumberField v-model="quantity" label="Quantity" :min="1" :max="99" />
        <XNumberField v-model="discount" label="Discount" :step="0.05" :min="0" :max="1" :format="{ style: 'percent' }" />
    </div>
</template>
