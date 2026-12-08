<script setup lang="ts">
import { ref } from 'vue';
import { XMaskInput } from '@/components/x/mask-input';

const birthday = ref('');
const expiry = ref('');
</script>

<template>
    <div class="grid w-full max-w-sm gap-5 sm:grid-cols-2">
        <XMaskInput
            v-model="birthday"
            label="Date of birth"
            mask="99/99/9999"
            placeholder="dd/mm/yyyy"
        />
        <XMaskInput
            v-model="expiry"
            label="Card expiry"
            mask="99/99"
            placeholder="mm/yy"
        />
    </div>
</template>
