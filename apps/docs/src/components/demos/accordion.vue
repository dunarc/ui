<script setup lang="ts">
import { ref } from 'vue';
import { XAccordion } from '@/components/x/accordion';

const open = ref('refund');

const faqs = [
    { value: 'refund', title: 'Can I get a refund?', content: 'Yes, within 14 days.' },
    { value: 'team', title: 'Can I add my team?', content: 'Every plan includes three people.' },
    { value: 'cancel', title: 'Can I cancel?', content: 'At any time, from your settings.' },
];
</script>

<template>
    <XAccordion v-model="open" class="w-full max-w-md" :items="faqs" />
</template>
