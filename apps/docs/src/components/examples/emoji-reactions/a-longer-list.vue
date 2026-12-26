<script setup lang="ts">
import { ref } from 'vue';
import { XEmojiReactions, type XEmojiReaction } from '@/components/x/emoji-reactions';

const reactions = ref<XEmojiReaction[]>([{ emoji: '🏆', name: 'Trophy', count: 4 }]);

const more = [
    { emoji: '😀', name: 'Smile' },
    { emoji: '😍', name: 'Love it' },
    { emoji: '🤔', name: 'Thinking' },
    { emoji: '😢', name: 'Sad' },
    { emoji: '👏', name: 'Clap' },
    { emoji: '🙏', name: 'Thank you' },
    { emoji: '💪', name: 'Strong' },
    { emoji: '🔥', name: 'Fire' },
    { emoji: '💯', name: 'Hundred' },
    { emoji: '✅', name: 'Done' },
    { emoji: '🏆', name: 'Trophy' },
    { emoji: '🎁', name: 'Gift' },
];
</script>

<template>
    <XEmojiReactions v-model="reactions" :more="more" />
</template>
