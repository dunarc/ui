<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXToast, XToaster } from '@/components/x/toast';

const toast = useXToast();

function upload(): void {
    const id = toast.progress('Uploading contract.pdf');
    let percent = 0;

    const timer = setInterval(() => {
        percent += 20;
        toast.setProgress(id, percent);

        if (percent >= 100) {
            clearInterval(timer);
            toast.complete(id, 'Contract uploaded');
        }
    }, 400);
}
</script>

<template>
    <div class="flex max-w-md flex-wrap justify-center gap-3">
        <XButton @click="toast.success('Invoice sent', { description: 'Acme Ltd will get it by email.' })">Success</XButton>
        <XButton severity="secondary" @click="toast.info('Customer archived', { description: 'You can find it under Archived.', action: { label: 'Undo', onClick: () => toast.success('Customer restored') } })">With a button</XButton>
        <XButton severity="secondary" @click="toast.error('Could not save', { description: 'Check your connection and try again.' })">Error</XButton>
        <XButton severity="secondary" @click="toast.warning('Your plan ends tomorrow')">Warning</XButton>
        <XButton severity="secondary" @click="upload">Progress</XButton>
    </div>
    <XToaster />
</template>
