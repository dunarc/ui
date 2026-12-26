<script setup lang="ts">
import { ref } from 'vue';
import { XSignaturePad } from '@/components/x/signature-pad';

const signature = ref('');
</script>

<template>
    <XSignaturePad class="w-full max-w-xl" v-model="signature" label="Signature" signer="Amara Okafor" hint="Saved as a picture with a clear background." />
</template>
