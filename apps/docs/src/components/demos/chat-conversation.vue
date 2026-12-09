<script setup lang="ts">
import { XChatConversation } from '@/components/x/chat-conversation';
import { XChatMessage } from '@/components/x/chat-message';
import { XChatPrompt } from '@/components/x/chat-prompt';
import { XChatSuggestions } from '@/components/x/chat-suggestions';
import { suggestions, useFakeChat } from '../examples/ai-chat/fake-chat';

const { messages, status, sendMessage, stop } = useFakeChat();
</script>

<template>
    <div class="flex h-[32rem] max-h-[80svh] w-full max-w-2xl flex-col gap-4">
        <XChatConversation :busy="status === 'streaming'" class="-mx-2 flex-1" content-class="px-2 pb-2">
            <p v-if="!messages.length" class="m-auto text-muted-foreground">Ask something to start.</p>
            <XChatMessage
                v-for="(message, index) in messages"
                :key="message.id"
                :message="message"
                :streaming="status !== 'ready' && index === messages.length - 1"
            />
        </XChatConversation>
        <XChatSuggestions :suggestions="suggestions" :disabled="status !== 'ready'" @select="(text) => sendMessage({ text })" />
        <XChatPrompt :status="status" placeholder="Ask about your invoices" @submit="sendMessage" @stop="stop()" />
    </div>
</template>
