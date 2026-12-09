<script setup lang="ts">
import { XAiSummary } from '@/components/x/ai-summary';
import { XButton } from '@/components/x/button';

const updatedAt = new Date(Date.now() - 5 * 60_000);
</script>

<template>
    <div class="w-full max-w-lg">
        <XAiSummary title="This week in short" text="Payments are up, and most came from Acme Ltd. Blue Harbour is now nine days late." :updated-at="updatedAt" refreshable>
            <template #actions>
                <XButton size="sm" severity="secondary">View late invoices</XButton>
                <XButton size="sm" severity="secondary" scheme="ghost">Ask a question</XButton>
            </template>
        </XAiSummary>
    </div>
</template>
