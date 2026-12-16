<script setup lang="ts">
import { ref } from 'vue';
import { XCommentBox, type XCommentSubmit } from '@/components/x/comment-box';

const text = ref('');
const files = ref<File[]>([]);
const posted = ref('');

function post(comment: XCommentSubmit): void {
    posted.value = `Posted with ${comment.files.length === 1 ? '1 file' : `${comment.files.length} files`}.`;
    text.value = '';
    files.value = [];
}
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-3">
        <XCommentBox v-model="text" v-model:files="files" attach accept="image/*,.pdf" @submit="post" />
        <p v-if="posted" class="text-sm text-muted-foreground">{{ posted }}</p>
    </div>
</template>
