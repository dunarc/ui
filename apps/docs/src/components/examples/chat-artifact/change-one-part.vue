<script setup lang="ts">
import { ref } from 'vue';
import { XChatArtifact, type XArtifact, type XArtifactAsk } from '@/components/x/chat-artifact';

const open = ref<string | null>('letter');
const asked = ref<XArtifactAsk>();

const artifacts: XArtifact[] = [
    {
        id: 'letter',
        title: 'Letter to the neighbours',
        kind: 'markdown',
        versions: [
            '# Dear neighbours,\n\nOn Saturday we are showing number 12 to visitors, from 10:00 to 14:00. A few more cars than usual will be on Palm Close.\n\nVisitors will park along the park side, so your gates stay clear. If anything is in your way, call Ada on +234 801 234 5678.',
        ],
    },
];
</script>

<template>
    <div class="flex w-full flex-col gap-3">
        <div class="@container relative flex h-96 overflow-hidden rounded-card border border-border">
            <XChatArtifact v-model="open" askable wide :expandable="false" :artifacts="artifacts" @ask="(change) => (asked = change)" />
        </div>
        <p role="status" class="text-sm text-muted-foreground">{{ asked ? `“${asked.text}” for “${asked.selection}”` : 'Select a few words in the letter.' }}</p>
    </div>
</template>
