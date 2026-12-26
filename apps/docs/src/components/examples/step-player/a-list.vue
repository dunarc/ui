<script setup lang="ts">
import { XStepPlayer } from '@/components/x/step-player';

const steps = [
    { title: 'Send an invoice', description: 'By email or WhatsApp, in under a minute.' },
    { title: 'Get paid online', description: 'By card, bank transfer or USSD. The invoice marks itself as paid.' },
    { title: 'See who owes you', description: 'Late invoices rise to the top, with a reminder ready to send.' },
];
</script>

<template>
    <div class="w-full max-w-md">
        <XStepPlayer variant="list" autoplay loop :steps="steps" :labels="{ player: 'How it works' }" />
    </div>
</template>
