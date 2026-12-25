# XTextarea

Multi-line text with its label, hint and error.

```vue
<script setup lang="ts">
import { XTextarea } from '@/components/x/textarea';
</script>

<template>
    <XTextarea v-model="notes" label="Notes" :rows="3" autosize :error="errors.notes" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | String |
| `rows` | Starting height, default 4 |
| `autosize` | Grow with the text. Browsers without support keep a normal scrolling box |
| `toolbar` | Buttons for bold, italic, a link and lists, which write Markdown |
| `toolbar-hint` | The note at the end of the toolbar, `Markdown works too` unless you change it |
| `counter` | The number of characters beside the label, out of `maxlength` when it is set |
| `plain` | No border, background or padding, and it grows with the text. For a compose [dialog](/components/dialog#compose) |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

Other attributes, such as `maxlength`, go to the `<textarea>`.

## Toolbar and counter

`toolbar` puts buttons above the text for bold, italic, a link, and bulleted and numbered lists. They write Markdown around the selection, so what is saved stays plain text, and a second press on bold or italic takes the marks off. ⌘B and ⌘I work while typing. `counter` shows how many characters there are beside the label, out of `maxlength`.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTextarea } from '@/components/x/textarea';

const description = ref('New logo, colours and type for the spring launch.');
</script>

<template>
    <div class="w-full max-w-lg">
        <XTextarea v-model="description" label="Description" :rows="5" maxlength="2000" toolbar counter />
    </div>
</template>
```

Show the saved text as Markdown, with HTML turned off, such as Laravel's `Str::markdown($text, ['html_input' => 'strip'])`. Set `toolbarHint` for every textarea in `config.ts`, or leave it empty.
