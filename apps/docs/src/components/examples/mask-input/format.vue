<script setup lang="ts">
import { ref } from 'vue';
import { XMaskInput } from '@/components/x/mask-input';

const plate = ref('');
const account = ref('');
const serial = ref('');
</script>

<template>
    <div class="grid w-full max-w-sm gap-5">
        <XMaskInput v-model="plate" label="Plate number" mask="AAA-999AA" />
        <XMaskInput v-model="account" label="Account number" mask="999 999 9999" />
        <XMaskInput v-model="serial" label="Serial number" mask="a*-999-**" />
    </div>
</template>
