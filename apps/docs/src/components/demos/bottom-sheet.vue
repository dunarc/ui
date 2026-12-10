<script setup lang="ts">
import { Copy, Mail } from '@dunarc/icons';
import { ref } from 'vue';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import { XButton } from '@/components/x/button';

const open = ref(false);
</script>

<template>
    <XBottomSheet v-model:open="open" title="Share invoice" description="Choose how to send it.">
        <template #trigger><XButton>Share</XButton></template>
        <div class="flex flex-col gap-3">
            <XButton block severity="secondary" @click="open = false">
                <template #leading><Mail class="size-4" :stroke-width="1.5" /></template>
                Send by email
            </XButton>
            <XButton block @click="open = false">
                <template #leading><Copy class="size-4" :stroke-width="1.5" /></template>
                Copy link
            </XButton>
        </div>
    </XBottomSheet>
</template>
