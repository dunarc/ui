<script setup lang="ts">
import { ref } from 'vue';
import { XOtpInput } from '@/components/x/otp-input';

const code = ref('481');
</script>

<template>
    <div class="w-full max-w-xs"><XOtpInput v-model="code" label="Verification code" hint="Sent to +234 801 234 5678" /></div>
</template>
