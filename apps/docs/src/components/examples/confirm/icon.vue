<script setup lang="ts">
import { Send, Trash } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { useXConfirm, XConfirmHost } from '@/components/x/confirm';

const confirm = useXConfirm();

const remove = () =>
    confirm.require({
        icon: Trash,
        title: 'Delete this customer?',
        description: 'Their invoices stay.',
        confirmLabel: 'Delete customer',
    });

const send = () => confirm.require({ icon: Send, title: 'Send 12 invoices?', description: 'Each customer gets one email.', confirmLabel: 'Send invoices', severity: 'primary' });
</script>

<template>
    <div class="flex flex-wrap justify-center gap-3">
        <XButton severity="secondary" @click="remove">Delete</XButton>
        <XButton severity="secondary" @click="send">Send</XButton>
    </div>
    <XConfirmHost />
</template>
