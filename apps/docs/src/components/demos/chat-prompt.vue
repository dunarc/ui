<script setup lang="ts">
import { ref } from 'vue';
import { XChatPrompt } from '@/components/x/chat-prompt';

const text = ref('');
const model = ref('fast');
const sent = ref('');

function send({ text: words, files }: { text: string; files: File[] }) {
    sent.value = `Sent “${words}”${files.length ? ` with ${files.length} files` : ''}.`;
}
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3">
        <XChatPrompt
            v-model="text"
            v-model:model="model"
            placeholder="Ask about your invoices"
            :models="[
                { value: 'fast', label: 'Fast' },
                { value: 'thorough', label: 'Thorough' },
            ]"
            @submit="send"
        />
        <p role="status" class="text-sm text-muted-foreground">{{ sent }}</p>
    </div>
</template>
