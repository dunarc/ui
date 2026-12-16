# XKanban

Cards in columns, such as tasks moving from To do to Done. People drag a card to another column or another place in its own, or move it with the keyboard.

```vue
<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XKanban, type XKanbanColumn, type XKanbanMove } from '@/components/x/kanban';

type Task = { id: number; column: string; title: string };

const props = defineProps<{ tasks: Task[] }>();
const tasks = ref(props.tasks);

const columns: XKanbanColumn[] = [
    { id: 'todo', label: 'To do' },
    { id: 'doing', label: 'In progress' },
    { id: 'done', label: 'Done' },
];

function save({ card, to, index }: XKanbanMove<Task>) {
    router.patch(`/tasks/${card.id}/move`, { column: to, position: index }, { preserveScroll: true });
}
</script>

<template>
    <XKanban v-model="tasks" :columns="columns" label="Tasks" @move="save" @open="router.visit(`/tasks/${$event.id}`)" />
</template>
```

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | Every card in board order. Each card has an `id`, the `column` it is in, and a `title` | |
| `columns` | The columns, each with an `id` and a `label` | |
| `label` | Names the board for screen readers, and is required | |
| `columnWidth` | The narrowest a column gets, in pixels | `272` |
| `counts` | The number of cards beside each column's label | `true` |
| `addable` | A plus button on each column that fires `add` | `false` |
| `canMove` | A function that gets the move and returns `false` to refuse it | |
| `disabled` | Cards can be opened but not moved | `false` |

A column can also take a `color` for the dot beside its label, and a `limit` for the most cards it holds.

`move` fires after a card is dropped somewhere new, with the card, the column it came `from`, the column it went `to`, its `index` there and the full list of `cards` in their new order. `v-model` already holds that order, so all that is left is to tell the server. `open` fires when someone clicks a card or presses Enter on it, and `add` fires with the column when its plus button is pressed.

The `card` slot sets what a card shows. The `header` slot goes after a column's label and count, `footer` goes under its cards, and `empty` replaces the "No cards" text in a column with none.

## Columns with limits

Give a column a `limit` and its count reads "3 / 3" once it is full. A full column will not take another card: the card stays where it was, the column's border turns red while the card is held over it, and its plus button is turned off. Cards can still move around inside it.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn } from '@/components/x/kanban';

const columns: XKanbanColumn[] = [
    { id: 'backlog', label: 'Backlog', color: 'var(--muted-foreground)' },
    { id: 'review', label: 'In review', color: 'var(--warning)', limit: 2 },
    { id: 'shipped', label: 'Shipped', color: 'var(--success)' },
];

const cards = ref([
    { id: 1, column: 'backlog', title: 'Export invoices to CSV' },
    { id: 2, column: 'backlog', title: 'Remind customers before a payment is due' },
    { id: 3, column: 'review', title: 'Dark mode for the receipts page' },
    { id: 4, column: 'review', title: 'Faster search on the customers list' },
    { id: 5, column: 'shipped', title: 'Pay with bank transfer' },
]);
</script>

<template>
    <XKanban v-model="cards" :columns="columns" label="Roadmap" :column-width="220" />
</template>
```

## Card content

The `card` slot gets the card and its column, so a card can show anything you keep on it: a tag, a due date, the person it belongs to. Leave out buttons and links, since the whole card is what people press and drag. Open the card's page from `open` instead.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XKanban, type XKanbanColumn } from '@/components/x/kanban';

type Ticket = { id: string; column: string; title: string; tag: string; due: string; owner: string };

const columns: XKanbanColumn[] = [
    { id: 'todo', label: 'To do' },
    { id: 'doing', label: 'In progress' },
];

const tickets = ref<Ticket[]>([
    { id: 'HAL-12', column: 'todo', title: 'Write the welcome email', tag: 'Marketing', due: 'Jan 8', owner: 'Ada Okafor' },
    { id: 'HAL-14', column: 'todo', title: 'Price the yearly plan', tag: 'Billing', due: 'Jan 12', owner: 'Tunde Bello' },
    { id: 'HAL-9', column: 'doing', title: 'Fix the slow invoice list', tag: 'Bug', due: 'Today', owner: 'Chioma Eze' },
]);
</script>

<template>
    <XKanban v-model="tickets" :columns="columns" label="Tickets" :column-width="240">
        <template #card="{ card }">
            <span class="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span class="font-mono">{{ card.id }}</span>
                <XBadge :tone="card.tag === 'Bug' ? 'danger' : 'neutral'">{{ card.tag }}</XBadge>
            </span>
            <span class="mt-1.5 block font-medium">{{ card.title }}</span>
            <span class="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>Due {{ card.due }}</span>
                <XAvatar :name="card.owner" size="xs" />
            </span>
        </template>
    </XKanban>
</template>
```

## Add cards

With `addable`, each column gets a plus button beside its count. It fires `add` with the column, so you can open a form for a new card, or put one straight in. The new card goes wherever you put it in the list: at the end of `v-model` puts it at the bottom of its column.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn } from '@/components/x/kanban';

const columns: XKanbanColumn[] = [
    { id: 'ideas', label: 'Ideas' },
    { id: 'planned', label: 'Planned' },
];

const cards = ref([{ id: 1, column: 'ideas', title: 'A referral programme' }]);
let next = 2;

function add(column: XKanbanColumn) {
    cards.value = [...cards.value, { id: next, column: String(column.id), title: `Idea ${next}` }];
    next++;
}
</script>

<template>
    <XKanban v-model="cards" :columns="columns" label="Ideas" :column-width="220" addable @add="add">
        <template #empty>Nothing here yet. Press + to add one.</template>
    </XKanban>
</template>
```

## Refuse a move

`canMove` gets every move before it happens, with the same details `move` sends, and the card stays put when it returns `false`. Use it for the rules of your process: here a card can go back to Draft, but it has to pass through Review before it reaches Published.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn, type XKanbanMove } from '@/components/x/kanban';

const columns: XKanbanColumn[] = [
    { id: 'draft', label: 'Draft' },
    { id: 'review', label: 'Review' },
    { id: 'published', label: 'Published' },
];

const posts = ref([
    { id: 1, column: 'draft', title: 'How we price our plans' },
    { id: 2, column: 'review', title: 'Ten years of Lagos tech' },
    { id: 3, column: 'published', title: 'Our first year' },
]);

function canMove({ from, to }: XKanbanMove) {
    return !(from === 'draft' && to === 'published');
}
</script>

<template>
    <XKanban v-model="posts" :columns="columns" label="Posts" :column-width="200" :can-move="canMove" />
</template>
```

## Save a move

The board changes `v-model` as soon as a card lands, so nobody waits for the server. If the server says no, put back the last order it agreed to. `move` has what a request needs, and its `cards` has the whole new order if you would rather save every position at once. Here the pretend server refuses anything moved back to To do.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XKanban, type XKanbanColumn, type XKanbanMove } from '@/components/x/kanban';
import { useXToast } from '@/components/x/toast';

type Task = { id: number; column: string; title: string };

const toast = useXToast();

const columns: XKanbanColumn[] = [
    { id: 'todo', label: 'To do' },
    { id: 'done', label: 'Done' },
];

const tasks = ref<Task[]>([
    { id: 1, column: 'todo', title: 'Call the bank' },
    { id: 2, column: 'todo', title: 'Send the March invoices' },
    { id: 3, column: 'done', title: 'Renew the domain' },
]);

let saved = tasks.value;

async function save({ card, to, index, cards }: XKanbanMove<Task>) {
    try {
        await saveMove(card.id, to, index);
        saved = cards;
    } catch {
        tasks.value = saved;
        toast.error(`${card.title} could not be moved`, { description: 'Try again in a moment.' });
    }
}

/** Stands in for a request, such as router.patch(`/tasks/${id}/move`). */
async function saveMove(id: number, column: string | number, position: number) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (column === 'todo') throw new Error(`Task ${id} cannot go back to place ${position + 1} of To do`);
}
</script>

<template>
    <XKanban v-model="tasks" :columns="columns" label="Tasks" :column-width="220" @move="save" />
</template>
```

## Accessibility

The board is a labelled region, and each column is a group named by its label with a list of cards inside. Tab lands on one card, and the arrow keys move between cards and columns. Space picks a card up, the arrow keys carry it up, down and across, and Space drops it. Escape puts it back where it was. Enter opens a card. Screen readers hear where the card is at each step, such as "In progress, place 2 of 4", and hear when a column will not take it.

On a phone, a card is picked up by holding it for a moment, so a swipe still scrolls the board. While a card is held near the edge of the board or the screen, they scroll.

## Motion

The other cards slide aside to make room, and a dropped card glides into its place. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. See [Project settings](/docs/settings#motion).
