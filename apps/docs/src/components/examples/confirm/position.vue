<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfirm, XConfirmHost } from '@/components/x/confirm';

const confirm = useXConfirm();
const positions = ['top-left', 'top', 'top-right', 'left', 'center', 'right', 'bottom-left', 'bottom', 'bottom-right'] as const;

function ask(position: (typeof positions)[number]): void {
    void confirm.require({ title: 'Leave without saving?', confirmLabel: 'Leave', position });
}
</script>

<template>
    <div class="grid grid-cols-3 gap-2">
        <XButton v-for="position in positions" :key="position" size="sm" severity="secondary" @click="ask(position)">{{ position }}</XButton>
    </div>
    <XConfirmHost />
</template>
