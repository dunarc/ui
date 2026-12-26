<script setup lang="ts">
import { ref } from 'vue';
import { XEmojiReactions, type XEmojiReaction } from '@/components/x/emoji-reactions';

const reactions = ref<XEmojiReaction[]>([
    { emoji: '👍', name: 'Thumbs up', count: 48, mine: true },
    { emoji: '❤️', name: 'Heart', count: 31 },
    { emoji: '👀', name: 'Eyes', count: 2 },
    { emoji: '🎉', name: 'Party', count: 12 },
    { emoji: '😂', name: 'Laughing', count: 9 },
    { emoji: '🙏', name: 'Thank you', count: 1 },
]);
</script>

<template>
    <XEmojiReactions v-model="reactions" :max="4" />
</template>
