<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCommentBox, XMentionText } from '@/components/x/comment-box';

const team = [
    { id: 4, name: 'Zainab Musa' },
    { id: 12, name: 'Kelechi Obi' },
];

const saved = ref('@[Zainab Musa](4) the palette file is ready for a look.');
const draft = ref('');
const editing = ref(false);

function edit(): void {
    draft.value = saved.value;
    editing.value = true;
}

function save(): void {
    saved.value = draft.value;
    editing.value = false;
}
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-2">
        <XCommentBox v-if="editing" v-model="draft" :people="team" submit-text="Save" cancel-text="Cancel" @submit="save" @cancel="editing = false" />
        <template v-else>
            <p class="rounded-xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed"><XMentionText :text="saved" /></p>
            <XButton size="xs" severity="neutral" scheme="ghost" class="self-start" @click="edit">Edit</XButton>
        </template>
    </div>
</template>
