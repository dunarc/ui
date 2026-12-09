<script setup lang="ts">
import { BriefcaseBusiness, Smile } from '@lucide/vue';
import { ref } from 'vue';
import { XAiWriter } from '@/components/x/ai-writer';
import { fakeRewrite as rewrite } from './fake-rewrite';

const post = ref('we fix phones fast and cheap, come to our shop');
</script>

<template>
    <div class="w-full max-w-md">
        <XAiWriter
            v-model="post"
            label="Post"
            :rewrite="rewrite"
            :actions="[
                { value: 'friendly', label: 'Make it friendly', icon: Smile },
                { value: 'formal', label: 'Make it formal', icon: BriefcaseBusiness },
            ]"
            :languages="['English', 'Yoruba', 'Hausa', 'Igbo']"
        />
    </div>
</template>
