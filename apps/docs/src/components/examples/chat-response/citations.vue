<script setup lang="ts">
import { XChatResponse } from '@/components/x/chat-response';
import { XChatSources } from '@/components/x/chat-sources';

const sources = [
    { url: 'https://example.com/reports/unpaid', title: 'Unpaid invoices' },
    { url: 'https://example.com/reports/balances', title: 'Customer balances' },
];
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3.5">
        <XChatResponse :text="'Blue Harbour owes the most. [1] [2]'" :sources="sources" />
        <XChatSources :sources="sources" />
    </div>
</template>
