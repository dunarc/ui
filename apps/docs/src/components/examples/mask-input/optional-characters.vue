<script setup lang="ts">
import { ref } from 'vue';
import { XMaskInput } from '@/components/x/mask-input';

const zip = ref('');
</script>

<template>
    <div class="w-full max-w-sm">
        <XMaskInput
            v-model="zip"
            label="ZIP code"
            mask="99999?-9999"
            hint="The last four digits are optional"
        />
    </div>
</template>
