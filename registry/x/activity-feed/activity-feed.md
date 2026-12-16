# XActivityFeed

A timeline of what happened on a record, such as a project: changes, uploads and comments, in the order you give them. Comments show in a bubble with their mentions coloured, and times such as "12 min ago" move on by themselves.

```vue
<script setup lang="ts">
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';

defineProps<{ activity: XActivity[] }>();
</script>

<template>
    <XActivityFeed :items="activity" />
</template>
```

Send the items from the controller, newest first. Times can be any date the browser reads, and an ISO string from Laravel works as it is.

```php
'activity' => $project->activities()->with('user')->latest()->take(20)->get()->map(fn (Activity $activity) => [
    'id' => $activity->id,
    'actor' => ['name' => $activity->user->name, 'src' => $activity->user->avatar_url],
    'action' => $activity->description,
    'comment' => $activity->comment,
    'at' => $activity->created_at->toIso8601String(),
]),
```

| Prop | Purpose | Default |
| --- | --- | --- |
| `items` | What happened, shown in the order given | |
| `label` | Names the list for screen readers | `Activity` |
| `empty-text` | Shown when there is nothing yet | `No activity yet` |

The `actions` slot puts buttons under each comment and gets the `item`. The `empty` slot replaces the empty text. Set `emptyText` for every feed with `activityFeed` in `config.ts`.

## Items

| Field | Purpose |
| --- | --- |
| `id` | Tells items apart |
| `actor` | Who did it, `{ name, src }`. Leave it out for things the app did |
| `action` | What they did, written after their name, such as `moved the project to **Review**`. Text between two stars is bold. A comment without one says "commented" |
| `at` | When it happened |
| `comment` | A comment, with mentions saved as `@[Name](id)` by [XCommentBox](/components/comment-box) |
| `files` | Files shared with the comment: `{ name, href, size }` |
| `edited` | Says "edited" beside the time |
| `icon`, `tone` | An icon in place of the picture, and its colour: `neutral`, `primary`, `success`, `warning`, `danger` or `info` |

## With a comment box

Put an XCommentBox above the feed and add each comment to the top once it is saved. With Inertia, the page's props bring the new comment back after the post, so nothing needs adding by hand.

```vue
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
```

## Things the app did

Leave out the actor and give an `icon`, such as when a payment goes through or a date passes. The `tone` colours it.

```vue
<script setup lang="ts">
import { CalendarClock, CircleCheck, UserPlus } from '@dunarc/icons';
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';

const hour = 60 * 60_000;

const items: XActivity[] = [
    { id: 3, icon: CircleCheck, tone: 'success', action: 'Payment of **₦240,000** received', at: new Date(Date.now() - 2 * hour) },
    { id: 2, icon: CalendarClock, tone: 'warning', action: 'Invoice **INV-1042** is due in 3 days', at: new Date(Date.now() - 26 * hour) },
    { id: 1, icon: UserPlus, tone: 'info', actor: { name: 'Tunde Bello' }, action: 'joined the team', at: new Date(Date.now() - 80 * hour) },
];
</script>

<template>
    <XActivityFeed :items="items" class="w-full max-w-md" />
</template>
```

## Buttons under comments

The `actions` slot shows under each comment, such as Edit and Delete for the person who wrote it.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { XButton } from '@/components/x/button';

const items = ref<XActivity[]>([
    { id: 2, actor: { name: 'Ada Okafor' }, comment: 'Sent the files to @[Kelechi Obi](12).', at: new Date(Date.now() - 5 * 60_000) },
    { id: 1, actor: { name: 'Kelechi Obi' }, comment: 'Thanks, these look right.', edited: true, at: new Date(Date.now() - 90 * 60_000) },
]);

function remove(item: XActivity): void {
    items.value = items.value.filter((each) => each.id !== item.id);
}
</script>

<template>
    <XActivityFeed :items="items" class="w-full max-w-md">
        <template #actions="{ item }">
            <XButton v-if="item.actor?.name === 'Ada Okafor'" size="xs" severity="neutral" scheme="ghost" @click="remove(item)">Delete</XButton>
        </template>
    </XActivityFeed>
</template>
```

## Accessibility

The feed is an ordered list named by `label`, and each item reads as one sentence, such as "Zainab Musa moved the project to Review 12 min ago". Pictures are hidden from screen readers because the name is written beside them. Each time is a `time` element with the exact moment, which also shows when the pointer rests on it.
