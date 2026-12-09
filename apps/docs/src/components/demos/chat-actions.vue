<script setup lang="ts">
import { ref } from 'vue';
import { XChatActions } from '@/components/x/chat-actions';

const feedback = ref<'good' | 'bad' | null>(null);
const tries = ref(0);
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-3">
        <p>Three customers owe $4,400.00 in total.</p>
        <XChatActions v-model:feedback="feedback" text="Three customers owe $4,400.00 in total." @retry="tries++" />
        <p role="status" class="text-sm text-muted-foreground">{{ feedback ? `You said this answer was ${feedback}.` : '' }} {{ tries ? `Tried again ${tries} times.` : '' }}</p>
    </div>
</template>
