# AI chat

A whole assistant chat, made of the chat elements: the conversation, each message, the answer in Markdown, the model's reasoning, the tools it used, its sources and the box people type in. Messages have the same shape as the [AI SDK](https://ai-sdk.dev)'s, so a chat from `useChat` can be passed in as it is:

```vue
<script setup lang="ts">
import { useChat } from '@ai-sdk/vue';
import { DefaultChatTransport } from 'ai';
import { filesToParts, XChatConversation, XChatMessage, XChatPrompt } from '@/components/x/ai-chat';

const { messages, status, sendMessage, stop, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: '/chat' }),
});

async function send({ text, files }: { text: string; files: File[] }) {
    sendMessage({ text, files: await filesToParts(files) });
}
</script>

<template>
    <div class="flex h-[40rem] flex-col gap-4">
        <XChatConversation :busy="status === 'streaming'" class="flex-1">
            <XChatMessage
                v-for="(message, index) in messages"
                :key="message.id"
                :message="message"
                :streaming="status !== 'ready' && index === messages.length - 1"
                @retry="regenerate()"
            />
        </XChatConversation>
        <XChatPrompt :status="status" @submit="send" @stop="stop()" />
    </div>
</template>
```

Install the AI SDK with `npm install ai @ai-sdk/vue`. Adding `ai-chat` adds every chat element, and `@/components/x/ai-chat` gives them all from one import.

## The elements

Each element can also be added on its own, such as `npx dunarc add chat-prompt` for only the box people type in. An element brings the others it needs: a message brings reasoning, tools and the rest, but the prompt does not bring the Markdown reader.

| Element | What it shows |
| --- | --- |
| XChatConversation | The scrolling list of messages |
| XChatMessage | One message, with its parts in order |
| XChatResponse | An answer in Markdown |
| XChatReasoning | The model's thoughts, in a row that opens |
| XChatTool | A tool the model used, and how it went |
| XChatConfirmation | A question before a tool runs |
| XChatQuestion | Questions the assistant asks before it goes on |
| XChatSources | The sources an answer used |
| XChatActions | Copy, try again and the thumbs |
| XChatSuggestions | Questions to ask with one tap |
| XChatPlan | The steps of a longer task |
| XChatAttachments | Files in a message or waiting to be sent |
| XChatPrompt | The box people type in |
| XChatArtifact | A panel for what the assistant makes, with a preview and every version |
| XChatHistory | The list of earlier chats |
| XChatVersions | Earlier answers and questions, with arrows to go back |

The elements work with any AI service, not only the AI SDK: give XChatMessage your own messages in the same shape, or use XChatResponse and the others with text you already have.

## Laravel

[Laravel AI](https://laravel.com/docs/ai-sdk) answers in the same format as the AI SDK, so the chat above works with a Laravel route. Install it with `composer require laravel/ai`, then make an agent with `php artisan make:agent Assistant`. The agent reads the earlier messages, and the route streams its answer:

```php
use App\Ai\Agents\Assistant;
use Illuminate\Http\Request;

Route::post('/chat', function (Request $request) {
    $messages = collect($request->input('messages'));
    $question = collect($messages->last()['parts'])->where('type', 'text')->pluck('text')->implode("\n");

    return (new Assistant($messages->slice(0, -1)))
        ->stream($question)
        ->usingVercelDataProtocol();
})->middleware('auth');
```

```php
namespace App\Ai\Agents;

use Illuminate\Support\Collection;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\Conversational;
use Laravel\Ai\Messages\Message;
use Laravel\Ai\Promptable;

class Assistant implements Agent, Conversational
{
    use Promptable;

    public function __construct(private Collection $history) {}

    public function instructions(): string
    {
        return 'You help small businesses with their invoices. Answer in short, plain sentences.';
    }

    public function messages(): iterable
    {
        return $this->history->map(fn (array $message) => new Message(
            $message['role'],
            collect($message['parts'])->where('type', 'text')->pluck('text')->implode("\n"),
        ));
    }
}
```

With Inertia, the CSRF token is sent for you. Keep the route behind `auth`, because every message costs money.

## Accessibility

The conversation is a log that screen readers follow, and while an answer is arriving it is marked busy, so the answer is read once it is complete instead of word by word. Each message starts with who wrote it. Every element works with the keyboard, and shimmers and spinners stand still for people who reduce motion. Each element's page says more.
