<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { useXConfirm, XConfirmHost } from '@/components/x/confirm';

const confirm = useXConfirm();
const result = ref('');

async function remove(): Promise<void> {
    const confirmed = await confirm.require({
        title: 'Delete this invoice?',
        description: 'This cannot be undone.',
        confirmLabel: 'Delete invoice',
        checkboxLabel: 'Email the customer',
    });

    result.value = confirmed ? 'Invoice deleted.' : 'Nothing was deleted.';
}
</script>

<template>
    <div class="flex flex-col items-center gap-4">
        <XButton severity="danger" @click="remove">Delete invoice</XButton>
        <p v-if="result" role="status" class="text-sm text-muted-foreground">{{ result }}</p>
    </div>
    <XConfirmHost />
</template>
