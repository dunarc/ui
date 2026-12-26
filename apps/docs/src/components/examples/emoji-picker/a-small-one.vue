<script setup lang="ts">
import { XEmojiPicker } from '@/components/x/emoji-picker';

const moods = [
    { emoji: '😍', name: 'Loved it' },
    { emoji: '🙂', name: 'Good' },
    { emoji: '😐', name: 'Fine' },
    { emoji: '🙁', name: 'Not good' },
    { emoji: '😡', name: 'Bad' },
];
</script>

<template>
    <XEmojiPicker :groups="[{ title: 'How was it?', emojis: moods }]" :search="false" :preview="false" :columns="5" />
</template>
