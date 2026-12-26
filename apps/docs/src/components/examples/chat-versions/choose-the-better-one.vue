<script setup lang="ts">
import { ref } from 'vue';
import { XChatChoice } from '@/components/x/chat-versions';

const chosen = ref<number | null>(null);

const answers = [
    'From 1 February, delivery inside Lagos costs **₦2,500**. Orders you have already placed keep the old price.',
    'Fuel costs us more than it did, so from 1 February delivery inside Lagos will be **₦2,500** instead of ₦2,000. We would rather tell you than cut corners.',
];
</script>

<template>
    <XChatChoice v-model="chosen" :answers="answers" class="w-full max-w-2xl" />
</template>
