<script setup lang="ts">
import { computed, ref } from 'vue';
import { XChatMessage, type XChatUIMessage } from '@/components/x/chat-message';
import type { XChatAnswer } from '@/components/x/chat-question';

const answers = ref<XChatAnswer[]>();

const message = computed<XChatUIMessage>(() => ({
    id: '1',
    role: 'assistant',
    parts: [
        { type: 'text', text: 'Happy to write the invoice. One thing first.' },
        {
            type: 'tool-askQuestions',
            toolCallId: 'ask-1',
            state: answers.value ? 'output-available' : 'input-available',
            input: {
                questions: [
                    {
                        question: 'Which currency should it use?',
                        options: [
                            { label: 'Naira', description: 'Your team uses it most', suggested: true },
                            { label: 'US dollar', description: 'The last two invoices to this client used it' },
                        ],
                    },
                ],
            },
            output: answers.value,
        },
    ],
}));

const save = (given: XChatAnswer[]) => (answers.value = given);
</script>

<template>
    <div class="w-full max-w-xl">
        <XChatMessage :message="message" :tools="{ askQuestions: { question: true } }" @answer="save" />
    </div>
</template>
