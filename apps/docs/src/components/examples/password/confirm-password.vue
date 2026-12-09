<script setup lang="ts">
import { ref } from 'vue';
import { XPassword } from '@/components/x/password';

const password = ref('');
const repeat = ref('');
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-6">
        <XPassword v-model="password" label="New password" :rules="{ min: 8 }" />
        <XPassword v-model="repeat" label="Repeat password" :match="password" />
    </div>
</template>
