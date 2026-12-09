<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatReasoning } from '@/components/x/chat-reasoning';

const thoughts = 'Look for invoices past their due date, then add them up for each customer. Blue Harbour has two, so it owes the most.';
const thinking = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function think() {
    thinking.value = true;
    timer = setTimeout(() => (thinking.value = false), 3000);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div class="flex w-full max-w-xl flex-col items-start gap-5">
        <XChatReasoning :text="thoughts" :streaming="thinking" />
        <XButton size="sm" severity="secondary" :disabled="thinking" @click="think">Think again</XButton>
    </div>
</template>
