<script setup lang="ts">
import { Cloud, Mail, Search } from '@dunarc/icons';
import { XChatTool } from '@/components/x/chat-tool';
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-2.5">
        <XChatTool title="Search invoices" :icon="Search" state="output-available" :input="{ status: 'unpaid' }" :output="{ found: 3 }" />
        <XChatTool title="Write reminders" :icon="Mail" state="input-available" />
        <XChatTool title="Get exchange rates" :icon="Cloud" state="output-error" error="The rates service did not answer." />
    </div>
</template>
