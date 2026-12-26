<script setup lang="ts">
import { ChevronsDownUp, ChevronsUpDown } from '@dunarc/icons';
import { XChatMessage } from '@/components/x/chat-message';
import { useChatVersions } from '@/components/x/chat-versions';
import { useFakeChat } from '../examples/chat-versions/fake-chat';

const { messages, status, regenerate, edit } = useFakeChat();
const { shown, keep, show, of } = useChatVersions(messages, status);

const retries = [
    { label: 'Shorter', value: 'shorter', icon: ChevronsDownUp },
    { label: 'More detail', value: 'longer', icon: ChevronsUpDown },
];

function retry(index: number, how?: string) {
    keep(index);
    regenerate(index, how);
}

function change(index: number, text: string) {
    keep(index);
    edit(index, text);
}
</script>

<template>
    <div class="flex min-h-96 w-full max-w-2xl flex-col gap-6 self-start">
        <XChatMessage
            v-for="(message, index) in shown"
            :key="message.id"
            :message="message"
            :streaming="status !== 'ready' && message === messages.at(-1)"
            :editable="status === 'ready'"
            :retries="retries"
            v-bind="of(index)"
            @update:version="(version) => show(index, version!)"
            @retry="(how) => retry(index, how)"
            @edit="(text) => change(index, text)"
        />
    </div>
</template>
