<script setup lang="ts">
import { ref } from 'vue';
import { XMaskInput } from '@/components/x/mask-input';

const account = ref('0123456789');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-3">
        <XMaskInput
            v-model="account"
            unmask
            label="Account number"
            mask="999 999 9999"
        />
        <p class="text-sm text-muted-foreground">Value: {{ account || 'empty' }}</p>
    </div>
</template>
