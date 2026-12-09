<script setup lang="ts">
import { ref } from 'vue';
import { XChatAttachments, type XChatFile } from '@/components/x/chat-attachments';

const files = ref<XChatFile[]>([
    { filename: 'contract.pdf', mediaType: 'application/pdf', size: 1_200_000 },
    { filename: 'prices.xlsx', mediaType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 84_000 },
]);
</script>

<template>
    <div class="w-full max-w-xl">
        <XChatAttachments :files="files" removable @remove="(index) => files.splice(index, 1)" />
    </div>
</template>
