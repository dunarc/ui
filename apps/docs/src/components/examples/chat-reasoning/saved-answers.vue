<script setup lang="ts">
import { XChatReasoning } from '@/components/x/chat-reasoning';

const thoughts = 'Compare due dates with payment dates for the last six invoices of each customer.';
</script>

<template>
    <div class="w-full max-w-xl">
        <XChatReasoning :text="thoughts" :duration="4" />
    </div>
</template>
