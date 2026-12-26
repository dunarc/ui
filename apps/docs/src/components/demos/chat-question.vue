<script setup lang="ts">
import { ref } from 'vue';
import { XChatQuestion, type XChatAnswer, type XChatQuestionItem } from '@/components/x/chat-question';

const answers = ref<XChatAnswer[]>();

const questions: XChatQuestionItem[] = [
    {
        question: 'What should the plan cover first?',
        description: 'I will start there and add the rest after.',
        options: [
            { label: 'App store listing', description: 'Screenshots, description and keywords', suggested: true },
            { label: 'Launch week', description: 'What goes out each day, and who posts it' },
            { label: 'Beta testers', description: 'Finding people and collecting their feedback' },
        ],
    },
    {
        question: 'Where will you announce it?',
        description: 'Pick as many as you like.',
        multiple: true,
        options: [{ label: 'Email newsletter' }, { label: 'Instagram and TikTok' }, { label: 'Blog post' }],
    },
];
</script>

<template>
    <XChatQuestion class="w-full max-w-2xl" :questions="questions" :answers="answers" @answer="answers = $event" />
</template>
