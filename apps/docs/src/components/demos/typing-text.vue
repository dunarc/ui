<script setup lang="ts">
import { XTypingText } from '@/components/x/typing-text';
</script>

<template>
    <p class="text-center text-3xl font-semibold">
        <XTypingText :text="['Send invoices in seconds.', 'Get paid on time.', 'Know where the money is.']" loop />
    </p>
</template>
