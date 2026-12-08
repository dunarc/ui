<script setup lang="ts">
import { ref } from 'vue';
import { XMaskInput } from '@/components/x/mask-input';

const code = ref('');
const found = ref('');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-3">
        <XMaskInput
            v-model="code"
            clear-incomplete
            label="Voucher"
            mask="AAAA-9999"
            @complete="found = $event"
        />
        <p role="status" class="text-sm text-muted-foreground">
            {{ found ? `Looking up ${found}` : 'Type a whole voucher' }}
        </p>
    </div>
</template>
