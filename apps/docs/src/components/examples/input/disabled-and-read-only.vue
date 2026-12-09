<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const plan = ref('Team');
const customerId = ref('CUS-1042');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XInput v-model="plan" label="Plan" disabled />
        <XInput v-model="customerId" label="Customer ID" readonly />
    </div>
</template>
