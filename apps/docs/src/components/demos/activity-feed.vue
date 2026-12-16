<script setup lang="ts">
import { CalendarClock, CircleCheck } from '@dunarc/icons';
import { ref } from 'vue';
import { people } from '../media';
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { XButton } from '@/components/x/button';
import { XCommentBox, type XCommentSubmit } from '@/components/x/comment-box';

/** Minutes before now, so the times always read the same. */
function minutesAgo(minutes: number): string {
    return new Date(Date.now() - minutes * 60_000).toISOString();
}

const me = { id: 'ada', ...people.ada };

const team = [
    me,
    { id: 'zainab', ...people.zainab, description: 'Design lead' },
    { id: 'kelechi', ...people.kelechi, description: 'Brand designer' },
    { id: 'grace', ...people.grace, description: 'Front-end engineer' },
    { id: 'tunde', ...people.tunde, description: 'Founder' },
];

const items = ref<XActivity[]>([
    { id: 6, actor: people.zainab, action: 'moved the project to **Review**', at: minutesAgo(12) },
    {
        id: 5,
        actor: people.grace,
        at: minutesAgo(60 * 3),
        comment: 'The new green fails contrast on white at small sizes. I nudged it darker in the palette file. @[Kelechi Obi](kelechi) can you swap it in the logo files?',
    },
    { id: 4, actor: people.kelechi, action: 'uploaded **logo-final.svg** and 5 other files', at: minutesAgo(60 * 26) },
    { id: 3, icon: CircleCheck, tone: 'success', action: '**Final logo files** was marked done', at: minutesAgo(60 * 24 * 3) },
    { id: 2, icon: CalendarClock, tone: 'info', action: 'The due date moved to **19 Dec**', at: minutesAgo(60 * 24 * 6) },
    { id: 1, actor: people.tunde, action: 'started the project', at: minutesAgo(60 * 24 * 21) },
]);

const comment = ref('');
let next = 7;

function post(posted: XCommentSubmit): void {
    items.value = [{ id: next++, actor: people.ada, at: new Date().toISOString(), comment: posted.text }, ...items.value];
    comment.value = '';
}

function remove(item: XActivity): void {
    items.value = items.value.filter((each) => each.id !== item.id);
}
</script>

<template>
    <section class="flex w-full max-w-2xl flex-col gap-5 rounded-2xl border border-border bg-card p-5">
        <h2 class="text-base font-semibold">Activity</h2>
        <XCommentBox v-model="comment" :people="team" :author="me" @submit="post" />
        <XActivityFeed :items="items">
            <template #actions="{ item }">
                <XButton v-if="item.actor?.name === me.name" size="xs" severity="neutral" scheme="ghost" @click="remove(item)">Delete</XButton>
            </template>
        </XActivityFeed>
    </section>
</template>
