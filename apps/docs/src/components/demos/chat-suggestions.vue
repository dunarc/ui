<script setup lang="ts">
import { ref } from 'vue';
import { XChatSuggestions } from '@/components/x/chat-suggestions';

const asked = ref('');
const ask = (question: string) => (asked.value = `You asked: ${question}`);
</script>

<template>
    <div class="flex flex-col gap-3">
        <XChatSuggestions :suggestions="['Draft a reminder', 'Who pays late most often?', 'Show it by month']" @select="ask" />
        <p role="status" class="text-sm text-muted-foreground">{{ asked }}</p>
    </div>
</template>
