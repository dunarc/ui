<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { useXConfirm, XConfirmHost } from '@/components/x/confirm';

const confirm = useXConfirm();
const result = ref('');

function closeAccount(reason: string, email: boolean): void {
    result.value = `${reason}${email ? ' (email sent)' : ''}`;
}

const close = () =>
    confirm.require({
        title: 'Close this account?',
        confirmLabel: 'Close account',
        reasonRequired: true,
        confirmPhrase: 'Acme',
        checkboxLabel: 'Email the customer',
        checkboxDefault: true,
        onConfirm: ({ reason, checkbox }) => closeAccount(reason, checkbox),
    });
</script>

<template>
    <div class="flex flex-col items-center gap-4">
        <XButton severity="secondary" @click="close">Close account</XButton>
        <p v-if="result" role="status" class="text-sm text-muted-foreground">{{ result }}</p>
    </div>
    <XConfirmHost />
</template>
