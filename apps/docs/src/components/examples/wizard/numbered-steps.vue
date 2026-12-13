<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('address');
const address = ref('');
const steps = [
    { value: 'cart', title: 'Cart' },
    { value: 'address', title: 'Address' },
    { value: 'delivery', title: 'Delivery' },
    { value: 'payment', title: 'Payment' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" indicator="numbers" submit-label="Pay ₦45,000">
        <template #cart><p class="text-sm">Two bags of rice and a crate of eggs.</p></template>
        <template #address><XInput v-model="address" label="Delivery address" /></template>
        <template #delivery><p class="text-sm">Delivered on Thursday, between 9 and 12.</p></template>
        <template #payment><p class="text-sm">You pay by card on the next page.</p></template>
    </XWizard>
</template>
