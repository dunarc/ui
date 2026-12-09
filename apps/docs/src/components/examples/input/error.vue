<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const email = ref('ada@example');
</script>

<template>
    <div class="w-full max-w-xs">
        <XInput v-model="email" label="Email" type="email" error="Enter a full email address, such as ada@example.com." />
    </div>
</template>
