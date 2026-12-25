<script setup lang="ts">
import { ref } from 'vue';
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { XButton } from '@/components/x/button';
import { XCommentBox } from '@/components/x/comment-box';

const team = [
    { id: 4, name: 'Zainab Musa' },
    { id: 12, name: 'Kelechi Obi' },
];

const items = ref<XActivity[]>([
    { id: 2, actor: { name: 'Ada Okafor' }, comment: '@[Zainab Musa](4) the palette file is ready for a look.', at: new Date(Date.now() - 5 * 60_000) },
    { id: 1, actor: { name: 'Zainab Musa' }, action: 'moved the project to **Review**', at: new Date(Date.now() - 40 * 60_000) },
]);

const editing = ref<XActivity['id'] | null>(null);
const draft = ref('');

function edit(item: XActivity): void {
    draft.value = item.comment ?? '';
    editing.value = item.id;
}

function save(item: XActivity): void {
    items.value = items.value.map((each) => (each.id === item.id ? { ...each, comment: draft.value, edited: true } : each));
    editing.value = null;
}
</script>

<template>
    <XActivityFeed :items="items" class="w-full max-w-lg">
        <template #comment="{ item }">
            <XCommentBox v-if="editing === item.id" v-model="draft" :people="team" submit-text="Save" cancel-text="Cancel" class="w-full" @submit="save(item)" @cancel="editing = null" />
        </template>
        <template #actions="{ item }">
            <XButton v-if="editing !== item.id" size="xs" severity="neutral" scheme="ghost" @click="edit(item)">Edit</XButton>
        </template>
    </XActivityFeed>
</template>
