<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatActions } from '@/components/x/chat-actions';

const answer = 'Three customers owe $4,400.00 in total.';
const shared = ref('');
const share = () => (shared.value = 'A link to this answer was copied.');
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3">
        <XChatActions :text="answer" :retry="false" :rate="false">
            <XButton size="sm" severity="neutral" scheme="ghost" @click="share">Share</XButton>
        </XChatActions>
        <p role="status" class="text-sm text-muted-foreground">{{ shared }}</p>
    </div>
</template>
