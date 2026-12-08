<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXConfirmPopup, XConfirmPopupHost } from '@/components/x/confirm-popup';

const popup = useXConfirmPopup();
const sides = ['left', 'top', 'bottom', 'right'] as const;

function ask(event: MouseEvent, side: (typeof sides)[number]): void {
    void popup.require({ target: event, title: 'Remove this item?', side });
}
</script>

<template>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <XButton v-for="side in sides" :key="side" severity="secondary" class="capitalize" @click="ask($event, side)">{{ side }}</XButton>
    </div>
    <XConfirmPopupHost />
</template>
