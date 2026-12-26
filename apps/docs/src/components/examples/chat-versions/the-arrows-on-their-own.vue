<script setup lang="ts">
import { ref } from 'vue';
import { XChatVersions } from '@/components/x/chat-versions';

const version = ref(1);
</script>

<template>
    <XChatVersions v-model="version" :total="3" />
</template>
