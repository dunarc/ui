<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XEmojiPicker, type XEmoji } from '@/components/x/emoji-picker';

const picked = ref<XEmoji>();

const custom = [
    {
        title: 'Dunarc',
        emojis: [
            { emoji: ':dunarc:', name: 'Dunarc', src: '/favicon.svg' },
            { emoji: ':ada:', name: 'Ada', words: 'team', src: '/images/people/woman-1.webp' },
            { emoji: ':grace:', name: 'Grace', words: 'team', src: '/images/people/woman-3.webp' },
        ],
    },
];
</script>

<template>
    <div class="flex min-w-0 flex-col items-center gap-3">
        <XEmojiPicker :custom="custom" @pick="picked = $event">
            <template #trigger>
                <XButton scheme="outline">Pick an emoji</XButton>
            </template>
        </XEmojiPicker>
        <p class="text-sm text-muted-foreground">{{ picked ? `You picked ${picked.emoji}` : 'Nothing picked yet' }}</p>
    </div>
</template>
