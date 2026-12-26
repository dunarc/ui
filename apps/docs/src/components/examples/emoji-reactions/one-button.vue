<script setup lang="ts">
import { ref } from 'vue';
import { XEmojiReactions, type XEmojiReaction } from '@/components/x/emoji-reactions';

const likes = ref<XEmojiReaction[]>([{ emoji: '❤️', name: 'Like', count: 128 }]);
</script>

<template>
    <XEmojiReactions v-model="likes" :picker="false" :emojis="[{ emoji: '❤️', name: 'Like' }]" size="lg" />
</template>
