<script setup lang="ts">
import { XChatArtifact, XChatArtifactCard, useChatArtifacts } from '@/components/x/chat-artifact';
import { XChatConversation } from '@/components/x/chat-conversation';
import { XChatMessage } from '@/components/x/chat-message';
import { XChatPrompt } from '@/components/x/chat-prompt';
import { XChatSuggestions } from '@/components/x/chat-suggestions';
import { useFakeWriter } from '../examples/chat-artifact/fake-writer';

const { messages, status, ask, restore, stop } = useFakeWriter();
const { artifacts, open, version, streaming, card, toggle } = useChatArtifacts(messages, 'writePage');

open.value = 'Open house page';
</script>

<template>
    <div class="@container relative flex h-[44rem] max-h-[85svh] w-full overflow-hidden rounded-card border border-border bg-background">
        <div class="flex min-w-0 flex-1 flex-col">
            <XChatConversation :busy="status === 'streaming'" class="flex-1" content-class="p-5">
                <XChatMessage v-for="message in messages" :key="message.id" :message="message" :actions="false">
                    <template #tool-writePage="{ part }">
                        <XChatArtifactCard v-if="card(part)" v-bind="card(part)!" @open="toggle(part)" />
                    </template>
                </XChatMessage>
            </XChatConversation>
            <div class="flex flex-col gap-3 p-4 pt-2">
                <XChatSuggestions v-if="messages.length === 6" :suggestions="['Say where to park']" @select="ask" />
                <XChatPrompt :status="status" :voice="false" placeholder="Ask for a change" @submit="({ text }) => ask(text)" @stop="stop()" />
            </div>
        </div>
        <XChatArtifact v-model="open" v-model:version="version" :artifacts="artifacts" :streaming="streaming" @restore="(_, older) => restore(older)" />
    </div>
</template>
