<script setup lang="ts">
import { ref } from 'vue';
import { XAiWriter } from '@/components/x/ai-writer';
import { fakeRewrite } from '../examples/ai-writer/fake-rewrite';

const description = ref('we fix phones fast and cheap, come to our shop');
</script>

<template>
    <div class="w-full max-w-md">
        <XAiWriter v-model="description" label="Description" :rewrite="fakeRewrite" />
    </div>
</template>
