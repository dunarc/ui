# XVoiceInput

A microphone button for speaking instead of typing. While it records, a waveform moves with the voice, a timer counts, and the words appear as they are spoken. The tick puts the words into your field; the cross throws them away.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTextarea } from '@/components/x/textarea';
import { XVoiceInput } from '@/components/x/voice-input';

const note = ref('');
</script>

<template>
    <XTextarea v-model="note" label="Note" />
    <XVoiceInput @result="(words) => (note = note ? `${note} ${words}` : words)" />
</template>
```

The browser turns the speech into text in Chrome, Edge and Safari, so nothing is sent to your server. Firefox cannot, and there the button stays hidden unless you add your own speech to text, below. The chat's prompt uses this component for its microphone.

## Speech to text on your server

Pass `transcribe` to record the audio and send it to your server instead. It works in every browser that can record, and services such as Whisper understand names and accents better than browsers do.

```ts
async function transcribe(audio: Blob) {
    const form = new FormData();
    form.append('audio', audio, 'recording.webm');

    const response = await fetch('/transcribe', {
        method: 'POST',
        body: form,
        headers: { 'X-XSRF-TOKEN': decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '') },
    });

    return response.text();
}
```

```html
<XVoiceInput :transcribe="transcribe" @result="addWords" />
```

With [Laravel AI](https://laravel.com/docs/ai-sdk), the route is a few lines:

```php
use Illuminate\Http\Request;
use Laravel\Ai\Transcription;

Route::post('/transcribe', function (Request $request) {
    $request->validate(['audio' => ['required', 'file', 'max:25000']]);

    return (string) Transcription::fromUpload($request->file('audio'))->generate();
})->middleware('auth');
```

## Language

The browser listens for the language it is set to. Set `lang` when people speak another, such as `en-NG` for English as spoken in Nigeria or `fr-FR` for French.

```html
<XVoiceInput lang="en-NG" @result="addWords" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `lang` | The language spoken, such as `en-NG` | The browser's |
| `transcribe` | Sends the recording to your server and gives back the text | |
| `show-transcript` | Shows the words while they are spoken | `true` |
| `max-seconds` | Stops by itself after this long | `120` |
| `label` | The button's name | `Speak` |
| `v-model:active` | The recording bar is showing | `false` |
| `@result` | Receives the words | |
| `@cancel` | The recording was thrown away | |
| `@error` | Receives a message to show, such as when the microphone is blocked | |

## Accessibility

The button is named “Speak”. When recording starts, the keyboard moves to the tick, and screen readers hear that it is recording. Escape throws the recording away. When it ends, the keyboard goes back to the microphone. The waveform is only a picture, so screen readers skip it.
