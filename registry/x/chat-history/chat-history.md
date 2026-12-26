# XChatHistory

The list of earlier chats: pinned ones first, then by day, with a search and a menu for each chat.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatHistory, type XChatHistoryItem } from '@/components/x/chat-history';

const chats = ref<XChatHistoryItem[]>([
    { id: 1, title: 'Prices for the new shop', at: '2026-12-20T09:00:00', pinned: true },
    { id: 2, title: 'Letter to the landlord', at: new Date() },
    { id: 3, title: 'Who still owes us money', at: new Date(), busy: true },
]);
const current = ref<string | number | null>(2);
const open = ref(false);

function change(id: string | number, changes: Partial<XChatHistoryItem>) {
    chats.value = chats.value.map((chat) => (chat.id === id ? { ...chat, ...changes } : chat));
}
</script>

<template>
    <div class="flex h-dvh">
        <XChatHistory
            v-model="current"
            v-model:open="open"
            :chats="chats"
            class="border-e border-border"
            @create="current = null"
            @rename="(id, title) => change(id, { title })"
            @pin="(id, pinned) => change(id, { pinned })"
            @delete="(id) => (chats = chats.filter((chat) => chat.id !== id))"
        />
        <main class="flex-1">
            <button class="lg:hidden" @click="open = true">Show chats</button>
        </main>
    </div>
</template>
```

`v-model` is the id of the open chat. Renaming, pinning and deleting send events, so save the change and update your list. Give a chat an `href`, and its row is a link that opens with Inertia or Vue Router.

Below 1024 pixels the list waits in a drawer that `v-model:open` opens. Set `:drawer="false"` to keep it in the page at every size, such as inside a sidebar of your own.

## Chats

| Field | Purpose |
| --- | --- |
| `id`, `title` | |
| `at` | When something was last said. Chats are ordered and grouped by it |
| `pinned` | Goes to the top |
| `busy` | The assistant is still answering |
| `unread` | There is an answer the person has not seen |
| `href` | Makes the row a link |
| `text` | Words from the chat, which are searched too |

## Deleting

A deleted chat leaves the list at once, with an Undo button for six seconds. `@delete` comes when that time has passed, so your server is only asked once it is certain. It also comes when another chat is deleted or the list leaves the page. If the browser is closed in those seconds, the chat stays. Change the time with `undo`, in milliseconds. With `:undo="0"` it deletes at once.

## Older chats

Set `has-more` while your server has older chats. `@more` comes when someone scrolls near the end, and `loading` shows grey lines under the list:

```html
<XChatHistory :chats="chats" :has-more="nextPage !== null" :loading="loading" @more="loadMore" />
```

If they do not load, set `error`, and `@retry` comes from its button.

## Searching on your server

The search looks through the titles and `text` of the chats you passed. For a long history, set `remote` and search on your server with `v-model:query`. The words are still marked in what you give back:

```vue
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { XChatHistory, type XChatHistoryItem } from '@/components/x/chat-history';

const all: XChatHistoryItem[] = [
    { id: 1, title: 'Letter to the landlord', at: Date.now(), text: 'The roof has been leaking since Monday.' },
    { id: 2, title: 'Opening hours for December', at: Date.now() - 86_400_000, text: 'Sundays brought in 18% of the week.' },
    { id: 3, title: 'Prices for the new shop', at: Date.now() - 172_800_000, text: 'Set them before the December rush.' },
];
const query = ref('');
const answered = ref('');
const loading = computed(() => query.value !== answered.value);
const chats = computed(() => all.filter((chat) => `${chat.title} ${chat.text}`.toLowerCase().includes(answered.value.toLowerCase())));

// Stands in for a request to your server.
watch(query, (text, _, onCleanup) => {
    const timer = setTimeout(() => (answered.value = text), 500);

    onCleanup(() => clearTimeout(timer));
});
</script>

<template>
    <XChatHistory v-model:query="query" remote :chats="loading ? [] : chats" :loading="loading" :drawer="false" :create="false" class="h-80 rounded-card border border-border" />
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `chats` | The list | |
| `v-model` | The id of the open chat | `null` |
| `v-model:open` | The drawer on small screens | `false` |
| `v-model:query` | What is typed in the search | |
| `actions` | What the menu offers: `rename`, `pin`, `share`, `delete` | All four |
| `search` | The search field | `true` |
| `remote` | Your server does the searching | `false` |
| `create` | The button for a new chat | `true` |
| `drawer` | Waits in a drawer below 1024 pixels | `true` |
| `undo` | Time to bring a deleted chat back, in milliseconds | `6000` |
| `has-more` | There are older chats | `false` |
| `loading` | Chats are on their way | `false` |
| `error` | They did not load. A text takes the place of the usual words | `false` |
| `labels` | The words on it | |

Events: `create`, `rename`, `pin`, `share`, `delete`, `more` and `retry`. Slots: `header`, `footer`, and `menu` for more rows in a chat's menu, made with XDropdownMenuItem.

## Accessibility

The list is a navigation landmark, each day is a named group, and the open chat is marked as the current one. The menu button shows when it has the keyboard focus, and it is always there on touch screens. Enter keeps a new name and Escape brings the old one back. The time to undo stands still while the pointer or the focus is on it.
