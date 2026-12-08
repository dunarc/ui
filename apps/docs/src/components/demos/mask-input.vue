<script setup lang="ts">
import { ref } from 'vue';
import { XMaskInput } from '@/components/x/mask-input';

const card = ref('4242 4242');
const birthday = ref('');
const plate = ref('');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XMaskInput
            v-model="card"
            label="Card number"
            mask="9999 9999 9999 9999"
            autocomplete="cc-number"
        />
        <XMaskInput
            v-model="birthday"
            label="Date of birth"
            mask="99/99/9999"
            placeholder="dd/mm/yyyy"
        />
        <XMaskInput
            v-model="plate"
            label="Plate number"
            mask="AAA-999AA"
            hint="Capitals are added for you"
        />
    </div>
</template>
