<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { useXConfirmPopup, XConfirmPopupHost } from '@/components/x/confirm-popup';

const popup = useXConfirmPopup();
const result = ref('');

/** Stands in for a request to your server. */
const archiveOrder = () => new Promise((resolve) => setTimeout(resolve, 1500));

async function archive(event: MouseEvent): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: 'Archive this order?',
        confirmLabel: 'Archive',
        severity: 'primary',
        onConfirm: archiveOrder,
    });

    result.value = confirmed ? 'Order archived.' : 'Nothing changed.';
}
</script>

<template>
    <div class="flex flex-col items-center gap-4">
        <XButton severity="secondary" @click="archive">Archive order</XButton>
        <p v-if="result" role="status" class="text-sm text-muted-foreground">{{ result }}</p>
    </div>
    <XConfirmPopupHost />
</template>
