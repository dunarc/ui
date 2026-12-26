<script setup lang="ts">
import { Bold, ImageIcon, Italic, Link, List, Smile } from '@dunarc/icons';
import { onMounted, ref, useTemplateRef } from 'vue';
import { XButton } from '@/components/x/button';
import { insertEmoji, XEmojiPicker } from '@/components/x/emoji-picker';

const message = ref('Hello Ngozi,\n\nFrom this week we are\nopen on Sundays too.\n\nCome in for breakfast ');
const field = useTemplateRef<HTMLTextAreaElement>('field');
const tools = [
    { label: 'Bold', icon: Bold },
    { label: 'Italic', icon: Italic },
    { label: 'Add a link', icon: Link },
    { label: 'Add a list', icon: List },
    { label: 'Add a picture', icon: ImageIcon },
];

// Until someone clicks into the message, emoji go at the end.
onMounted(() => field.value?.setSelectionRange(message.value.length, message.value.length));
</script>

<template>
    <div class="w-full max-w-xl overflow-hidden rounded-card border border-border bg-card">
        <p class="flex gap-3 border-b border-border px-5 py-3 text-sm"><span class="text-muted-foreground">To</span>customers@example.com</p>
        <p class="flex gap-3 border-b border-border px-5 py-3 text-sm"><span class="text-muted-foreground">Subject</span>We are open on Sundays</p>
        <div class="flex gap-0.5 border-b border-border p-1.5">
            <XButton v-for="tool in tools" :key="tool.label" scheme="ghost" size="sm" icon :aria-label="tool.label"><component :is="tool.icon" /></XButton>
            <XEmojiPicker :close-on-pick="false" align="end" @pick="insertEmoji(field!, $event.emoji)">
                <template #trigger>
                    <XButton scheme="ghost" size="sm" icon aria-label="Add an emoji" class="ms-auto"><Smile /></XButton>
                </template>
            </XEmojiPicker>
        </div>
        <textarea ref="field" v-model="message" aria-label="Message" class="block h-56 w-full resize-none bg-transparent px-5 py-4 text-sm leading-relaxed outline-none" />
    </div>
</template>
