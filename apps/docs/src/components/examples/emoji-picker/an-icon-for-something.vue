<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XEmojiPicker } from '@/components/x/emoji-picker';

const icon = ref('🌍');
</script>

<template>
    <div class="flex flex-col gap-2">
        <p class="text-sm font-medium">Project icon</p>
        <div class="flex items-center gap-3">
            <span class="flex size-14 items-center justify-center rounded-lg border border-border text-3xl">{{ icon }}</span>
            <XEmojiPicker @pick="icon = $event.emoji">
                <template #trigger>
                    <XButton scheme="outline">Change</XButton>
                </template>
            </XEmojiPicker>
            <XButton v-if="icon" scheme="ghost" @click="icon = ''">Remove</XButton>
        </div>
    </div>
</template>
