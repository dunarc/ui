<script setup lang="ts">
import { ref } from 'vue';
import { XChatQuestion, type XChatAnswer, type XChatQuestionItem } from '@/components/x/chat-question';

const answers = ref<XChatAnswer[]>();

const questions: XChatQuestionItem[] = [
    {
        question: 'Who should I invite to the review?',
        multiple: true,
        other: false,
        options: [
            { label: 'Amara Okafor', description: 'Design' },
            { label: 'Kwame Mensah', description: 'Engineering' },
            { label: 'Zainab Bello', description: 'Finance' },
        ],
    },
];
</script>

<template>
    <div class="w-full max-w-xl">
        <XChatQuestion :questions="questions" :answers="answers" @answer="answers = $event" />
    </div>
</template>
