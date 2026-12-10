<script setup lang="ts">
import { Send } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { useXConfirmPopup, XConfirmPopupHost } from '@/components/x/confirm-popup';

const popup = useXConfirmPopup();

const send = (event: MouseEvent) =>
    popup.require({
        target: event,
        icon: Send,
        title: 'Send to 128 customers?',
        description: 'They get the email within a few minutes.',
        confirmLabel: 'Send now',
        severity: 'primary',
    });
</script>

<template>
    <XButton severity="secondary" @click="send">Send newsletter</XButton>
    <XConfirmPopupHost />
</template>
