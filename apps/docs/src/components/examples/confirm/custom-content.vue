<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XConfirmDialog } from '@/components/x/confirm';

const open = ref(false);
</script>

<template>
    <XButton severity="secondary" @click="open = true">Change plan</XButton>
    <XConfirmDialog
        v-model:open="open"
        severity="primary"
        title="Move to the Team plan?"
        confirm-label="Change plan"
        @confirm="open = false"
    >
        <dl class="grid grid-cols-2 gap-y-2 rounded-lg bg-muted p-4 text-sm">
            <dt>Today</dt>
            <dd class="text-end">$12.00</dd>
            <dt>Each month</dt>
            <dd class="text-end">$48.00</dd>
        </dl>
    </XConfirmDialog>
</template>
