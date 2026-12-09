<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const small = ref('');
const medium = ref('');
const large = ref('');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-4">
        <XInput v-model="small" size="sm" aria-label="Small" placeholder="Small" />
        <XInput v-model="medium" aria-label="Medium" placeholder="Medium" />
        <XInput v-model="large" size="lg" aria-label="Large" placeholder="Large" />
    </div>
</template>
