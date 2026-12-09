<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const website = ref('example.com');
const weight = ref('12.5');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XInput v-model="website" label="Website" prefix="https://" />
        <XInput v-model="weight" label="Weight" suffix="kg" inputmode="decimal" />
    </div>
</template>
