<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { XChatMessage, type XChatUIMessage } from '@/components/x/chat-message';

const messages: XChatUIMessage[] = [
    { id: '1', role: 'user', parts: [{ type: 'text', text: 'Which customers still owe us money?' }] },
    {
        id: '2',
        role: 'assistant',
        parts: [
            { type: 'reasoning', text: 'Look for invoices past their due date.', state: 'done' },
            { type: 'tool-searchInvoices', toolCallId: 't1', state: 'output-available', input: { status: 'unpaid' }, output: { found: 3 } },
            { type: 'text', text: 'Three customers owe **$4,400.00** in total. Blue Harbour owes the most. [1]' },
            { type: 'source-url', sourceId: 's1', url: 'https://example.com/reports/unpaid', title: 'Unpaid invoices' },
        ],
    },
];
</script>

<template>
    <div class="flex w-full max-w-2xl flex-col gap-6">
        <XChatMessage v-for="message in messages" :key="message.id" :message="message" :tools="{ searchInvoices: { title: 'Search invoices', icon: Search } }" />
    </div>
</template>
