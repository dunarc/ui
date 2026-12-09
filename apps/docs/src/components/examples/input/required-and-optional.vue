<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const name = ref('');
const company = ref('');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XInput v-model="name" label="Full name" autocomplete="name" required />
        <XInput v-model="company" label="Company" autocomplete="organization" optional />
    </div>
</template>
