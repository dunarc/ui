<script setup lang="ts">
import { XMentionText, mentionPlainText } from '@/components/x/comment-box';

const comment = 'Looks great. @[Kelechi Obi](12) can you check the favicon at 16 px before Friday?';
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-3 text-sm">
        <p class="rounded-xl bg-muted px-3.5 py-2.5 leading-relaxed"><XMentionText :text="comment" /></p>
        <p class="text-muted-foreground">{{ mentionPlainText(comment) }}</p>
    </div>
</template>
