<script setup lang="ts">
import { XChatCitation, XChatSources } from '@/components/x/chat-sources';

const unpaid = { url: 'https://example.com/reports/unpaid', title: 'Unpaid invoices' };
const balances = { url: 'https://example.com/reports/balances', title: 'Customer balances' };
const sources = [unpaid, balances];
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3.5">
        <p>Blue Harbour owes the most. <XChatCitation :number="1" :source="unpaid" /> <XChatCitation :number="2" :source="balances" /></p>
        <XChatSources :sources="sources" />
    </div>
</template>
