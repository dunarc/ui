<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { XChatConversation, XChatMessage, XChatPrompt, XChatSuggestions } from '@/components/x/ai-chat';
import { firstAnswer, suggestions, useFakeChat } from '../examples/ai-chat/fake-chat';

const { messages, status, sendMessage, stop, regenerate } = useFakeChat(firstAnswer);
const tools = { searchInvoices: { title: 'Search invoices', icon: Search } };
</script>

<template>
    <div class="flex h-[46rem] max-h-[85svh] w-full max-w-2xl flex-col gap-4">
        <XChatConversation :busy="status === 'streaming'" class="-mx-2 flex-1" content-class="px-2 pb-2">
            <XChatMessage
                v-for="(message, index) in messages"
                :key="message.id"
                :message="message"
                :tools="tools"
                :streaming="status !== 'ready' && index === messages.length - 1"
                @retry="regenerate()"
            />
        </XChatConversation>
        <XChatSuggestions :suggestions="suggestions" :disabled="status !== 'ready'" @select="(text) => sendMessage({ text })" />
        <XChatPrompt :status="status" placeholder="Ask about your invoices" :models="[{ value: 'fast', label: 'Fast' }, { value: 'thorough', label: 'Thorough' }]" @submit="sendMessage" @stop="stop()" />
    </div>
</template>
