<script setup lang="ts">
import { ref } from 'vue';
import { XChatQuestion, type XChatAnswer, type XChatQuestionItem, type XChatQuestionOption } from '@/components/x/chat-question';

const answers = ref<XChatAnswer[]>();

const questions: XChatQuestionItem[] = [
    {
        question: 'Which layout do you prefer?',
        other: false,
        options: [
            { label: 'Side menu', image: 'side' },
            { label: 'Top menu', image: 'top' },
            { label: 'Tiles', image: 'tiles' },
        ],
    },
];

/** The blocks of each small drawing, as grid areas. */
const drawings: Record<string, string[]> = {
    side: ['1 / 1 / 5 / 2', '1 / 2 / 2 / 5', '2 / 2 / 5 / 5'],
    top: ['1 / 1 / 2 / 5', '2 / 1 / 5 / 3', '2 / 3 / 5 / 5'],
    tiles: ['1 / 1 / 3 / 3', '1 / 3 / 3 / 5', '3 / 1 / 5 / 4', '3 / 4 / 5 / 5'],
};

const blocksOf = (option: XChatQuestionOption) => drawings[option.image!];
</script>

<template>
    <div class="w-full max-w-xl">
        <XChatQuestion :questions="questions" :answers="answers" @answer="answers = $event">
            <template #image="{ option }">
                <span class="grid h-24 grid-cols-4 grid-rows-4 gap-1.5 p-2.5">
                    <span v-for="area in blocksOf(option)" :key="area" class="rounded-sm bg-border-strong/60" :style="{ gridArea: area }" />
                </span>
            </template>
        </XChatQuestion>
    </div>
</template>
