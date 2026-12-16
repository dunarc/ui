<script setup lang="ts">
import { ref } from 'vue';
import { people } from '../media';
import { XCommentBox, XMentionText, type XCommentSubmit } from '@/components/x/comment-box';

const team = [
    { id: 1, ...people.zainab, description: 'Design lead' },
    { id: 2, ...people.kelechi, description: 'Brand designer' },
    { id: 3, ...people.grace, description: 'Front-end engineer' },
    { id: 4, ...people.tunde, description: 'Founder' },
    { id: 5, ...people.chioma, description: 'Product manager' },
];

const text = ref('Looks great. @[Kelechi Obi](2) can you check the favicon at 16 px before Friday?');
const posted = ref<XCommentSubmit | null>(null);

function post(comment: XCommentSubmit): void {
    posted.value = comment;
    text.value = '';
}
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-4">
        <XCommentBox v-model="text" :people="team" :author="people.ada" @submit="post" />
        <div v-if="posted" class="flex flex-col gap-2 ps-11 text-sm">
            <p class="rounded-xl bg-muted px-3.5 py-2.5 leading-relaxed"><XMentionText :text="posted.text" /></p>
            <p class="text-xs text-muted-foreground">
                Saved as <code class="font-mono [overflow-wrap:anywhere]">{{ posted.text }}</code>, mentioning {{ posted.mentions.length === 1 ? '1 person' : `${posted.mentions.length} people` }}.
            </p>
        </div>
    </div>
</template>
