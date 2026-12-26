<script setup lang="ts">
import { PanelLeft } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatHistory, type XChatHistoryItem } from '@/components/x/chat-history';
import { XChatMessage } from '@/components/x/chat-message';
import { XChatPrompt } from '@/components/x/chat-prompt';
import { startChats } from '../examples/chat-history/chats';

const chats = ref(startChats());
const current = ref<string | number | null>(2);
const open = ref(false);
const chat = computed(() => chats.value.find((item) => item.id === current.value));

function change(id: string | number, changes: Partial<XChatHistoryItem>) {
    chats.value = chats.value.map((item) => (item.id === id ? { ...item, ...changes } : item));
}

function remove(id: string | number) {
    chats.value = chats.value.filter((item) => item.id !== id);
}
</script>

<template>
    <div class="flex h-[42rem] max-h-[85svh] w-full overflow-hidden rounded-card border border-border bg-background">
        <XChatHistory
            v-model="current"
            v-model:open="open"
            :chats="chats"
            class="border-e border-border"
            @create="current = null"
            @rename="(id, title) => change(id, { title })"
            @pin="(id, pinned) => change(id, { pinned })"
            @delete="remove"
        />
        <div class="flex min-w-0 flex-1 flex-col">
            <div class="flex items-center gap-2 px-4 py-3">
                <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Show chats" class="lg:hidden" @click="open = true"><PanelLeft class="size-4.5" :stroke-width="1.5" /></XButton>
                <h2 class="truncate text-[0.9375rem] font-semibold">{{ chat?.title ?? 'New chat' }}</h2>
            </div>
            <div class="min-h-0 flex-1 overflow-y-auto">
                <div v-if="chat" class="mx-auto flex max-w-2xl flex-col gap-6 p-5">
                    <XChatMessage role="user" :message="{ id: `q${chat.id}`, role: 'user', parts: [{ type: 'text', text: chat.question }] }" />
                    <XChatMessage :message="{ id: `a${chat.id}`, role: 'assistant', parts: [{ type: 'text', text: chat.text }] }" />
                </div>
                <p v-else class="px-5 pt-32 text-center text-2xl font-semibold tracking-tight">What are we working on?</p>
            </div>
            <div class="mx-auto w-full max-w-2xl p-4 pt-2"><XChatPrompt :voice="false" /></div>
        </div>
    </div>
</template>
