# XAiWriter, XAiDiff

A text field with a “Write with AI” menu. People can improve their writing, fix the spelling, make it shorter or translate it. The new text is shown as changes, struck through in red and added in green, so they can keep it, undo it or try again. If they select a few words first, only those words change.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XAiWriter, type XAiWriteRequest } from '@/components/x/ai-writer';

const description = ref('we fix phones fast and cheap, come to our shop');

async function rewrite(request: XAiWriteRequest) {
    const response = await fetch('/rewrite', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? ''),
        },
        body: JSON.stringify(request),
    });

    return response.text();
}
</script>

<template>
    <XAiWriter v-model="description" label="Description" :rewrite="rewrite" />
</template>
```

`rewrite` receives the `action`, the `text` to change and, for Translate, the `language`. It gives back the new text. If it fails, the field says so and nothing changes.

## Your own actions

Replace the menu with what suits your app, and choose the languages under Translate. An empty list of languages hides Translate.

```html
<XAiWriter
    v-model="post"
    label="Post"
    :rewrite="rewrite"
    :actions="[
        { value: 'friendly', label: 'Make it friendly', icon: Smile },
        { value: 'formal', label: 'Make it formal', icon: Briefcase },
    ]"
    :languages="['English', 'Yoruba', 'Hausa', 'Igbo']"
/>
```

## Review changes

XAiDiff shows what changed between two texts, word by word, for reviews of your own.

```html
<XAiDiff before="we fix phones fast and cheap" after="We fix phones quickly, at a fair price" />
```

## Laravel

With [Laravel AI](https://laravel.com/docs/ai-sdk), the route turns each action into an instruction and returns the new text:

```php
use Illuminate\Http\Request;
use function Laravel\Ai\agent;

Route::post('/rewrite', function (Request $request) {
    $data = $request->validate([
        'action' => ['required', 'in:improve,spelling,shorter,translate'],
        'text' => ['required', 'string', 'max:5000'],
        'language' => ['required_if:action,translate', 'string', 'max:40'],
    ]);

    $task = match ($data['action']) {
        'improve' => 'Improve the writing and keep the meaning.',
        'spelling' => 'Fix the spelling and grammar only.',
        'shorter' => 'Make it shorter and keep the meaning.',
        'translate' => "Translate it into {$data['language']}.",
    };

    return (string) agent(instructions: "{$task} Reply with the new text only.")->prompt($data['text']);
})->middleware('auth');
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The text | |
| `rewrite` | Receives `{ action, text, language }` and gives back the new text | |
| `label`, `hint`, `error`, `required`, `disabled`, `rows` | As on Textarea | `rows` is `4` |
| `actions` | `{ value, label, icon }` for each item in the menu | Improve, spelling, shorter |
| `languages` | The languages under Translate | English, French, Spanish, Portuguese |
| `button-label` | The menu button's words | `Write with AI` |

## Motion

"Writing…" shimmers with XShimmerText while the AI works. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion.

## Accessibility

The menu works with the arrow keys, and Translate opens with the right arrow. While the text is being rewritten, the field cannot be changed and screen readers hear “Writing”. When the suggestion is ready, they hear so, and the keyboard moves to Keep. Removed and added words are read as “Removed” and “Added”, so the changes do not rely on colour.
