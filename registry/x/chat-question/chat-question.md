# XChatQuestion

Questions an assistant asks before it goes on. People pick an answer, type their own or skip, and several questions come one after the other.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatQuestion, type XChatAnswer, type XChatQuestionItem } from '@/components/x/chat-question';

const answers = ref<XChatAnswer[]>();

const questions: XChatQuestionItem[] = [
    {
        question: 'What should the plan cover first?',
        description: 'I will start there and add the rest after.',
        options: [
            { label: 'App store listing', description: 'Screenshots, description and keywords', suggested: true },
            { label: 'Launch week', description: 'What goes out each day, and who posts it' },
            { label: 'Beta testers', description: 'Finding people and collecting their feedback' },
        ],
    },
    {
        question: 'Where will you announce it?',
        description: 'Pick as many as you like.',
        multiple: true,
        options: [{ label: 'Email newsletter' }, { label: 'Instagram and TikTok' }, { label: 'Blog post' }],
    },
];
</script>

<template>
    <XChatQuestion :questions="questions" :answers="answers" @answer="answers = $event" />
</template>
```

`@answer` gives one entry for each question, in order: `{ question, answers, skipped }`. Pass them back as `answers`, and the card becomes a short record of what was said. While you send them, set `loading` to lock the card.

A picked answer comes back as its `label`, which is what a language model understands best. Give an option a `value` when your own code needs something else.

## Several answers

With `multiple`, people pick as many as they like. When there is only one question, the button counts them.

```ts
const questions: XChatQuestionItem[] = [
    {
        question: 'Who should I invite to the review?',
        multiple: true,
        other: false,
        options: [
            { label: 'Amara Okafor', description: 'Design' },
            { label: 'Kwame Mensah', description: 'Engineering' },
            { label: 'Zainab Bello', description: 'Finance' },
        ],
    },
];
```

## Answers with pictures

Give the options an `image` for anything that is easier to see than to read, such as a layout or a color. They then show as tiles.

```ts
const questions: XChatQuestionItem[] = [
    {
        question: 'Which layout do you prefer?',
        other: false,
        options: [
            { label: 'Side menu', image: 'side' },
            { label: 'Top menu', image: 'top' },
            { label: 'Tiles', image: 'tiles' },
        ],
    },
];
```

`image` is usually the address of a picture. Here it is a name, because the drawings come from the `image` slot, which gets the `option`:

```html
<XChatQuestion :questions="questions">
    <template #image="{ option }">
        <LayoutDrawing :name="option.image" />
    </template>
</XChatQuestion>
```

## In a chat

Give the model a tool that asks, and set `question: true` on it in XChatMessage. It shows the questions while they arrive, and then a record of the answers:

```html
<XChatMessage :message="message" :tools="{ askQuestions: { question: true } }" @answer="save" />
```

On your server, the tool has an input and no `execute`, so the [AI SDK](https://ai-sdk.dev) waits for the browser to answer it:

```ts
const askQuestions = tool({
    description: 'Ask the person up to 4 short questions when you need a decision before you can go on.',
    inputSchema: z.object({
        questions: z.array(
            z.object({
                question: z.string(),
                description: z.string().optional(),
                multiple: z.boolean().optional(),
                options: z.array(z.object({ label: z.string(), description: z.string().optional(), suggested: z.boolean().optional() })),
            }),
        ),
    }),
});
```

`@answer` gives you the answers and the part. Send them back as the tool's result:

```ts
const save = (answers: XChatAnswer[], part: XChatToolPart) =>
    addToolOutput({ tool: 'askQuestions', toolCallId: part.toolCallId, output: answers });
```

Give `useChat` the AI SDK's `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls`, and the assistant goes on by itself once it has the answers. If your tool's input has another shape, pass a function in place of `true`: `question: (input) => input.items`.

Without tools, send the answers as the next message. `answersToText(answers)` writes them as plain text.

## Words

`labels` changes any word on the card, such as for another language. Set them once for the whole app as `chatQuestion: { labels }` in your [project settings](/docs/settings).

```html
<XChatQuestion :questions="questions" :labels="{ other: 'Autre chose', skip: 'Passer', send: 'Envoyer' }" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `questions` | `{ question, description, options, multiple, other }` for each question | `[]` |
| `answers` | What was answered. Shows the record in place of the questions | |
| `streaming` | The questions are still arriving, so they can't be answered yet | `false` |
| `loading` | Locks the card while the answers are sent | `false` |
| `other` | Adds “Something else” with a box to type in. A question's own `other` wins | `true` |
| `skippable` | Shows Skip | `true` |
| `labels` | The words on the card | |
| `@answer` | Receives the answers once the last question is answered or skipped | |

An option is `{ label, value, description, suggested, image }`. Only the label is needed.

## Accessibility

The question names its answers, which are radio buttons or checkboxes. The arrow keys move between radio buttons, and 1 to 9 pick an answer from anywhere in the card. The keyboard moves to each new question, and to the record at the end. The card never takes the keyboard when it appears, so nobody is interrupted while they type.
