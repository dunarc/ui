<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfirm, XConfirmHost } from '@/components/x/confirm';

const confirm = useXConfirm();

/** Stands in for a request to your server. */
const refundInvoice = () => new Promise((resolve) => setTimeout(resolve, 1500));

const refund = () =>
    confirm.require({
        title: 'Refund $125.00?',
        confirmLabel: 'Refund',
        severity: 'primary',
        onConfirm: refundInvoice,
    });
</script>

<template>
    <XButton severity="secondary" @click="refund">Refund</XButton>
    <XConfirmHost />
</template>
