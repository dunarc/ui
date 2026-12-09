<script setup lang="ts">
import { ref } from 'vue';
import { XPassword } from '@/components/x/password';

const password = ref('');
</script>

<template>
    <div class="w-full max-w-sm">
        <XPassword
            v-model="password"
            label="New password"
            :rules="{ min: 12, mixedCase: true, numbers: true, symbols: true }"
        />
    </div>
</template>
