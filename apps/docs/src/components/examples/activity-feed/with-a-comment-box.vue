<script setup lang="ts">
import { ref } from 'vue';
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { XCommentBox, type XCommentSubmit } from '@/components/x/comment-box';

const me = { name: 'Ada Okafor' };
const team = [
    { id: 4, name: 'Zainab Musa' },
    { id: 12, name: 'Kelechi Obi' },
];

const items = ref<XActivity[]>([{ id: 1, actor: { name: 'Zainab Musa' }, action: 'moved the project to **Review**', at: new Date(Date.now() - 40 * 60_000) }]);
const text = ref('');

function post(comment: XCommentSubmit): void {
    items.value = [{ id: Date.now(), actor: me, comment: comment.text, at: new Date() }, ...items.value];
    text.value = '';
}
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-5">
        <XCommentBox v-model="text" :people="team" :author="me" @submit="post" />
        <XActivityFeed :items="items" />
    </div>
</template>
