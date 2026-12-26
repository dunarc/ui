<script setup lang="ts">
import { ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XEmojiReactions, type XEmojiReaction } from '@/components/x/emoji-reactions';
import { people } from '../media';

const reactions = ref<XEmojiReaction[]>([
    { emoji: '🚀', name: 'Rocket', count: 3, people: ['Ada', 'Zainab', 'Tunde'] },
    { emoji: '🔥', name: 'Fire', count: 2, mine: true, people: ['Grace'] },
]);
</script>

<template>
    <article class="flex w-full max-w-md items-start gap-3">
        <XAvatar :src="people.nnamdi.src" :name="people.nnamdi.name" />
        <div class="flex min-w-0 flex-col gap-2">
            <p class="font-medium">{{ people.nnamdi.name }}</p>
            <p>The new booking page is live. Thanks for all the late nights.</p>
            <XEmojiReactions v-model="reactions" />
        </div>
    </article>
</template>
