<script setup lang="ts">
import { ref } from 'vue';
import { XMoneyInput } from '@/components/x/money-input';

const price = ref<number | null>(125000);
const fee = ref<number | null>(null);
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XMoneyInput v-model="price" label="Price" :hint="`Saved as ${price ?? 'nothing'}`" />
        <XMoneyInput v-model="fee" label="Fee" currency="NGN" placeholder="0.00" />
    </div>
</template>
