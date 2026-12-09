<script setup lang="ts">
import { XChatPlan } from '@/components/x/chat-plan';
</script>

<template>
    <div class="w-full max-w-md">
        <XChatPlan
            title="Close November"
            :steps="[
                { title: 'Match bank payments', status: 'done' },
                { title: 'Find unpaid invoices', status: 'done' },
                { title: 'Write the reminders', status: 'running' },
                { title: 'Create the report' },
            ]"
        />
    </div>
</template>
