<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatConfirmation } from '@/components/x/chat-confirmation';

const answer = ref('');
const send = () => (answer.value = 'Sent.');
const cancel = () => (answer.value = 'Nothing was sent.');
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3">
        <XChatConfirmation
            title="Send 3 payment reminders?"
            description="To Blue Harbour, Acme Ltd and Northwind."
            confirm-label="Send"
            cancel-label="Cancel"
            @confirm="send"
            @cancel="cancel"
        >
            <XButton size="sm" severity="secondary" scheme="outline">Review first</XButton>
        </XChatConfirmation>
        <p role="status" class="text-sm text-muted-foreground">{{ answer }}</p>
    </div>
</template>
