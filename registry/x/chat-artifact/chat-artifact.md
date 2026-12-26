# XChatArtifact

A panel beside the chat for what the assistant makes: a page, a document or code. It has a preview, the code, and every version, and a card in the chat opens it.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatArtifact, XChatArtifactCard, type XArtifact } from '@/components/x/chat-artifact';

const page: XArtifact = {
    id: 'page',
    title: 'Open house page',
    kind: 'html',
    versions: ['<h1>Open house</h1>', '<h1>Open house on Saturday</h1>\n<p>Come between 10:00 and 14:00.</p>'],
};
const open = ref<string | null>(null);
</script>

<template>
    <div class="@container relative flex h-[40rem] border border-border">
        <div class="flex-1 p-5"><XChatArtifactCard :artifact="page" :active="open === page.id" @open="open = page.id" /></div>
        <XChatArtifact v-model="open" :artifacts="[page]" />
    </div>
</template>
```

`v-model` is the id of the open one, and `null` closes the panel. Put the panel next to the chat in an element with `@container relative flex` and a height. From 672 pixels across, the panel stands beside the chat. Below that it covers the chat, with an arrow to go back.

## With the AI SDK

Let the assistant make things with a tool. `useChatArtifacts` finds them in the messages, and gives the panel and the cards what they need:

```vue
<script setup lang="ts">
import { useChat } from '@ai-sdk/vue';
import { XChatArtifact, XChatArtifactCard, useChatArtifacts } from '@/components/x/chat-artifact';
import { XChatMessage } from '@/components/x/chat-message';

const { messages, sendMessage } = useChat();
const { artifacts, open, version, streaming, card, toggle } = useChatArtifacts(messages, 'writePage');
</script>

<template>
    <div class="@container relative flex h-dvh">
        <div class="flex-1 overflow-y-auto p-5">
            <XChatMessage v-for="message in messages" :key="message.id" :message="message">
                <template #tool-writePage="{ part }">
                    <XChatArtifactCard v-if="card(part)" v-bind="card(part)!" @open="toggle(part)" />
                </template>
            </XChatMessage>
        </div>
        <XChatArtifact
            v-model="open"
            v-model:version="version"
            :artifacts="artifacts"
            :streaming="streaming"
            @fix="(id, message) => sendMessage({ text: `The page is broken: ${message}` })"
            @restore="(id, older) => sendMessage({ text: `Go on from version ${older}.` })"
        />
    </div>
</template>
```

On your server, the tool takes these fields. Ask for `title` and `kind` before `content`, so the panel knows them while the content is still arriving:

| Field | Purpose |
| --- | --- |
| `title` | Shown on the card and the panel |
| `kind` | `html`, `markdown`, `code`, or a word of your own |
| `content` | The page, document or code, whole each time |
| `id` | The same id makes the next version. Without it, the title is used |
| `lang` | The language of the code, such as `php` |
| `filename` | The name of the downloaded file |

The panel opens by itself when the assistant starts to make something. Pass `{ follow: false }` as the third argument to leave that to a press on the card.

## Kinds

| Kind | What shows |
| --- | --- |
| `html` | The page, and its code |
| `markdown` | A document, in a size for reading |
| `code` | The code, coloured by `lang` |
| Your own | What you draw in the `preview` slot, and the code when it has a `lang` |

A page runs in a sandboxed frame. Its scripts work, but they can't reach your site, its cookies or the person's account. If your site sends a Content Security Policy, the frame follows it too, so a strict one can stop the page's own scripts and styles.

## Your own preview

Draw anything else in the `preview` slot. While something is being written, `streaming` is true and `content` can be cut off, so wait for it before you read it as JSON:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatArtifact, type XArtifact } from '@/components/x/chat-artifact';
import { XSimpleTable } from '@/components/x/simple-table';

const open = ref<string | null>('visitors');

const artifacts: XArtifact[] = [
    {
        id: 'visitors',
        title: 'Visitors on Saturday',
        kind: 'table',
        lang: 'json',
        versions: ['[\n    { "name": "Amara Okafor", "time": "10:00" },\n    { "name": "Kwame Mensah", "time": "11:30" }\n]'],
    },
];
</script>

<template>
    <div class="@container relative flex h-80 w-full overflow-hidden rounded-card border border-border">
        <XChatArtifact v-model="open" wide :expandable="false" :artifacts="artifacts">
            <template #preview="{ content }">
                <div class="p-5">
                    <XSimpleTable label="Visitors" row-key="name" :columns="[{ key: 'name', label: 'Name' }, { key: 'time', label: 'Time' }]" :rows="JSON.parse(content)" />
                </div>
            </template>
        </XChatArtifact>
    </div>
</template>
```

## Change one part

With `askable`, people select a few words in a document or in the code and say what to do with them. `@ask` gives their wish and the words, for your next message:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatArtifact, type XArtifact, type XArtifactAsk } from '@/components/x/chat-artifact';

const open = ref<string | null>('letter');
const asked = ref<XArtifactAsk>();

const artifacts: XArtifact[] = [
    {
        id: 'letter',
        title: 'Letter to the neighbours',
        kind: 'markdown',
        versions: [
            '# Dear neighbours,\n\nOn Saturday we are showing number 12 to visitors, from 10:00 to 14:00. A few more cars than usual will be on Palm Close.\n\nVisitors will park along the park side, so your gates stay clear. If anything is in your way, call Ada on +234 801 234 5678.',
        ],
    },
];
</script>

<template>
    <div class="flex w-full flex-col gap-3">
        <div class="@container relative flex h-96 overflow-hidden rounded-card border border-border">
            <XChatArtifact v-model="open" askable wide :expandable="false" :artifacts="artifacts" @ask="(change) => (asked = change)" />
        </div>
        <p role="status" class="text-sm text-muted-foreground">{{ asked ? `“${asked.text}” for “${asked.selection}”` : 'Select a few words in the letter.' }}</p>
    </div>
</template>
```

## Versions

The arrows go through the versions. On an older one, a bar offers the way back to the newest, and "Use this one" sends `restore`. Nothing is changed for you: send a message, or add the older content as a new version. In the code, lines that are new since the version before are marked, which `:changes="false"` turns off.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `artifacts` | Everything made in the chat, each `{ id, title, kind, versions, lang, filename }`. With several, the title opens a list | |
| `v-model` | The id of the open one, or `null` | `null` |
| `v-model:version` | The version, counted from 1. Without a value it follows the newest | |
| `v-model:view` | `preview` or `code` | `preview` |
| `v-model:wide` | Fills the page, over the chat | `false` |
| `streaming` | The newest version is still being written | `false` |
| `askable` | People can select words and ask for a change | `false` |
| `restorable` | “Use this one” on an older version | `true` |
| `fixable` | “Ask to fix it” when a page breaks | `true` |
| `changes` | Marks lines that are new since the version before | `true` |
| `download` | The download button | `true` |
| `expandable` | The button that fills the page | `true` |
| `labels` | The words on it | |
| `@ask` | Has `{ text, selection, id, version }` | |
| `@restore` | Has the id and the version | |
| `@fix` | Has the id and what went wrong | |

Slots: `preview`, and `actions` for more buttons in the bar.

XChatArtifactCard takes one `artifact`, its `version`, `active` while it is open, `streaming`, an `icon`, and `@open`.

## Accessibility

The panel is a region named by its title. When it covers the chat, the focus moves into it, the chat behind can't be reached, and Escape goes back. Closing gives the focus back to the card. The arrows read out the version, and a page that breaks is announced.
