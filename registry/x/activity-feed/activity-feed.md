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
| `group-by-day` | A heading for each day, such as Today or Dec 5 | `false` |
| `you-text` | Follows the name on items marked `you` | `(you)` |
| `variant` | `timeline` joins the pictures with a line. `compact` suits phones, and `list` a card on a dashboard | `timeline` |

The `actions` slot puts buttons under each comment and gets the `item`. The `comment` slot takes the place of a comment's bubble, and the `empty` slot replaces the empty text. Set `emptyText`, `groupByDay` and `youText` for every feed with `activityFeed` in `config.ts`.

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
| `you` | The person reading did it, so "(you)" follows their name |
| `badge` | A short label after the sentence, such as "Mentions you" |
| `highlight` | Tints the line, such as a mention of the person reading |
| `context` | Where it happened, such as a project: `{ label, href, color }`. The compact variant shows it before the time |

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

## Grouped by day

For a long history, such as a page of everything that happened, `group-by-day` puts a heading before each day. Today's items keep times such as "12 min ago", and earlier ones show the time of day, since the heading gives the date. Mark the reader's own items with `you`, and make a mention of them stand out with `highlight` and a `badge`:

```ts
const hour = 60 * 60_000;
const ago = (hours: number) => new Date(Date.now() - hours * hour);

const items: XActivity[] = [
    {
        id: 5,
        actor: people.tunde,
        action: 'mentioned you in **Mobile app v2**',
        badge: 'Mentions you',
        highlight: true,
        comment: '@[Ada Okafor](1) the beta build is up. Can you sign off the onboarding copy by Thursday?',
        at: ago(0.2),
    },
    { id: 4, actor: people.ada, you: true, action: 'moved **Brand refresh** to review', at: ago(0.5) },
    { id: 3, actor: people.grace, action: 'created **Lagos launch**', at: ago(26) },
    { id: 2, actor: people.kelechi, action: 'added 3 files to **Brand refresh**', at: ago(28) },
    { id: 1, actor: people.ada, you: true, action: 'finished **Final logo files**', at: ago(80) },
];
```

```html
<XActivityFeed :items="items" group-by-day class="w-full max-w-lg" />
```

## Compact on phones

On a narrow screen, `variant="compact"` drops the line between pictures and the bubble around comments, keeps a long comment to three lines, and shows only the first file with a count of the rest. Give each item a `context`, such as its project, and it shows with a colour square before the time, so a sentence can stay short:

```ts
const hour = 60 * 60_000;
const ago = (hours: number) => new Date(Date.now() - hours * hour);

const mobile = { label: 'Mobile app v2', href: '#', color: '#00a888' };
const brand = { label: 'Brand refresh', href: '#', color: '#257de0' };

const items: XActivity[] = [
    {
        id: 4,
        actor: people.tunde,
        action: 'mentioned you',
        badge: 'Mentions you',
        highlight: true,
        comment: '@[Ada Okafor](1) the beta build is up. Can you sign off the onboarding copy by Thursday?',
        context: mobile,
        at: ago(0.2),
    },
    { id: 3, actor: people.grace, action: 'moved it to **Review**', context: brand, at: ago(0.3) },
    {
        id: 2,
        actor: people.kelechi,
        action: 'added 3 files',
        files: [
            { name: 'logo-final.svg', href: '#', size: '18 KB' },
            { name: 'logo-mono.svg', href: '#', size: '14 KB' },
            { name: 'favicon-32.png', href: '#', size: '3 KB' },
        ],
        context: brand,
        at: ago(2),
    },
    { id: 1, actor: people.ada, you: true, action: 'finished **Beta to 50 testers**', context: mobile, at: ago(26) },
];
```

```html
<XActivityFeed :items="items" variant="compact" group-by-day class="w-full max-w-sm" />
```

## In a card

`variant="list"` suits a card on a dashboard. Each row has a larger picture in the person's own colour, the sentence, and the time under it, with a line between rows. Comment text and files stay out, so every row is short:

```ts
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

const items: XActivity[] = [
    { id: 4, actor: people.grace, action: 'finished **Final files** in **Brand refresh**', at: ago(40) },
    { id: 3, actor: people.tunde, action: 'commented on **Mobile app v2**', comment: 'The beta build is up.', at: ago(130) },
    { id: 2, actor: people.ada, you: true, action: 'added 2 files to **Brand refresh**', at: ago(300) },
    { id: 1, actor: people.kelechi, action: 'moved **Lagos launch** to review', at: ago(1500) },
];
```

```html
<XActivityFeed :items="items" variant="list" class="w-full max-w-sm" />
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

## Editing a comment in place

The `comment` slot takes the place of a comment's bubble. Put a comment box there while that comment is edited, and leave the slot empty for the others: they keep their bubble.

```vue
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
```

## Accessibility

The feed is an ordered list named by `label`, and each item reads as one sentence, such as "Zainab Musa moved the project to Review 12 min ago". Pictures are hidden from screen readers because the name is written beside them. Each time is a `time` element with the exact moment, which also shows when the pointer rests on it. Day headings are items of the list too, so they are read in place.
