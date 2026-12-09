<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';

const email = ref('');
</script>

<template>
    <div class="w-full max-w-xs">
        <XInput v-model="email" label="Email" type="email" placeholder="ada@example.com" hint="We only use it for receipts." autocomplete="email" />
    </div>
</template>
