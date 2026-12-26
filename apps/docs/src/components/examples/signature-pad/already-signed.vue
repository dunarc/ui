<script setup lang="ts">
import { XSignaturePad } from '@/components/x/signature-pad';

const signedAt = { date: '26 Dec, 2026', time: '2:05 PM', formatted: '26 Dec, 2026 at 2:05 PM' };
</script>

<template>
    <div class="w-full max-w-lg">
        <XSignaturePad readonly model-value="/signature.svg" signer="Amara Okafor" :signed-at="signedAt" label="Signature" />
    </div>
</template>
