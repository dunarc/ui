<script setup lang="ts">
import { ref } from 'vue';
import { XPhoneInput } from '@/components/x/phone-input';

const phone = ref('+2348012345678');
</script>

<template>
    <div class="w-full max-w-xs">
        <XPhoneInput v-model="phone" label="Phone" :hint="`Saved as ${phone || 'nothing'}`" />
    </div>
</template>
