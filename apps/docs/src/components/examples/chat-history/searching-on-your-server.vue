<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { XChatHistory, type XChatHistoryItem } from '@/components/x/chat-history';

const all: XChatHistoryItem[] = [
    { id: 1, title: 'Letter to the landlord', at: Date.now(), text: 'The roof has been leaking since Monday.' },
    { id: 2, title: 'Opening hours for December', at: Date.now() - 86_400_000, text: 'Sundays brought in 18% of the week.' },
    { id: 3, title: 'Prices for the new shop', at: Date.now() - 172_800_000, text: 'Set them before the December rush.' },
];
const query = ref('');
const answered = ref('');
const loading = computed(() => query.value !== answered.value);
const chats = computed(() => all.filter((chat) => `${chat.title} ${chat.text}`.toLowerCase().includes(answered.value.toLowerCase())));

// Stands in for a request to your server.
watch(query, (text, _, onCleanup) => {
    const timer = setTimeout(() => (answered.value = text), 500);

    onCleanup(() => clearTimeout(timer));
});
</script>

<template>
    <XChatHistory v-model:query="query" remote :chats="loading ? [] : chats" :loading="loading" :drawer="false" :create="false" class="h-80 rounded-card border border-border" />
</template>
