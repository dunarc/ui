# XCommentBox, XMentionText

A box for writing comments. Typing @ lists the people you pass in, and picking one adds a mention, coloured in the text. ⌘Enter or Ctrl+Enter posts the comment, and Enter alone starts a new line.

```vue
<script setup lang="ts">
import { useForm } from '@inertiajs/vue3';
import { XCommentBox, type XCommentSubmit, type XMentionPerson } from '@/components/x/comment-box';

const props = defineProps<{ project: { id: number }; members: XMentionPerson[]; user: { name: string; avatar: string | null } }>();

const form = useForm({ body: '' });

function post(comment: XCommentSubmit): void {
    form.transform((data) => ({ ...data, mentions: comment.mentions })).post(`/projects/${props.project.id}/comments`, {
        preserveScroll: true,
        onSuccess: () => form.reset(),
    });
}
</script>

<template>
    <XCommentBox v-model="form.body" :people="members" :author="{ name: user.name, src: user.avatar }" :busy="form.processing" :error="form.errors.body" @submit="post" />
</template>
```

The model holds the comment with each mention saved as `@[Kelechi Obi](12)`: the name as it was written, and the person's id. The `submit` event sends that text, the ids of the people mentioned, once each, and any files. The box keeps its text after Comment is pressed, so a save that fails loses nothing. Clear it once the comment is saved, as `form.reset()` does above.

| Prop | Purpose | Default |
| --- | --- | --- |
| `people` | Who can be mentioned: `{ id, name, src, description }`. Without people, @ is plain text | `[]` |
| `author` | The person writing, `{ name, src }`, shown beside the box | |
| `label` | Names the box for screen readers | `Comment` |
| `placeholder` | Shown while the box is empty | `Write a comment. Type @ to mention someone.` |
| `submit-text` | The button that posts | `Comment` |
| `cancel-text` | Shows a Cancel button that emits `cancel`, such as when editing | |
| `attach` | Shows the paperclip, and takes files that are dropped or pasted. Bind them with `v-model:files` | `false` |
| `accept` | Files the paperclip offers, such as `image/*,.pdf` | |
| `busy` | The comment is being saved: the button shows a spinner | `false` |
| `disabled` | Turns the box off | `false` |
| `error` | A message under the box, such as from the server | |

Set `placeholder`, `submitText` and `attach` for every comment box with `commentBox` in `config.ts`.

## Mentions

The list shows people whose name, or any word of it, starts with what follows the @, and it allows one space for a surname. A space after a name that matches no one closes the list, and the @ stays as text, so an email address or a price never opens it. Editing inside a mention turns it back into plain text.

On the server, the ids tell you who to notify. Check that each one belongs to the team before you use it.

```php
public function store(Request $request, Project $project)
{
    $data = $request->validate([
        'body' => ['required', 'string', 'max:5000'],
        'mentions' => ['array'],
        'mentions.*' => ['integer', Rule::exists('team_user', 'user_id')->where('team_id', $project->team_id)],
    ]);

    $comment = $project->comments()->create(['user_id' => $request->user()->id, 'body' => $data['body']]);

    User::whereIn('id', $data['mentions'] ?? [])
        ->whereKeyNot($request->user()->id)
        ->get()
        ->each->notify(new MentionedInComment($comment));

    return back();
}
```

If you would rather not trust the ids sent with the comment, read them from the text itself: `preg_match_all('/@\[[^\]]+\]\(([^)]+)\)/', $body, $found)` puts them in `$found[1]`.

## Showing a comment

XMentionText shows a saved comment with its mentions coloured, and keeps its line breaks. For places that cannot show colour, such as an email, `mentionPlainText()` turns each mention into `@Name`.

```vue
<script setup lang="ts">
import { XMentionText, mentionPlainText } from '@/components/x/comment-box';

const comment = 'Looks great. @[Kelechi Obi](12) can you check the favicon at 16 px before Friday?';
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-3 text-sm">
        <p class="rounded-xl bg-muted px-3.5 py-2.5 leading-relaxed"><XMentionText :text="comment" /></p>
        <p class="text-muted-foreground">{{ mentionPlainText(comment) }}</p>
    </div>
</template>
```

## Files

Give the box `attach` and a paperclip opens the file picker. Files that are dropped on the box or pasted into it are added too, and each shows above the buttons with a way to remove it. With Inertia, send them with `forceFormData: true`.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XCommentBox, type XCommentSubmit } from '@/components/x/comment-box';

const text = ref('');
const files = ref<File[]>([]);
const posted = ref('');

function post(comment: XCommentSubmit): void {
    posted.value = `Posted with ${comment.files.length === 1 ? '1 file' : `${comment.files.length} files`}.`;
    text.value = '';
    files.value = [];
}
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-3">
        <XCommentBox v-model="text" v-model:files="files" attach accept="image/*,.pdf" @submit="post" />
        <p v-if="posted" class="text-sm text-muted-foreground">{{ posted }}</p>
    </div>
</template>
```

## Editing a comment

Load a saved comment into the model and its mentions come back as mentions. Change the button's text and add a Cancel button for the edit.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCommentBox, XMentionText } from '@/components/x/comment-box';

const team = [
    { id: 4, name: 'Zainab Musa' },
    { id: 12, name: 'Kelechi Obi' },
];

const saved = ref('@[Zainab Musa](4) the palette file is ready for a look.');
const draft = ref('');
const editing = ref(false);

function edit(): void {
    draft.value = saved.value;
    editing.value = true;
}

function save(): void {
    saved.value = draft.value;
    editing.value = false;
}
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-2">
        <XCommentBox v-if="editing" v-model="draft" :people="team" submit-text="Save" cancel-text="Cancel" @submit="save" @cancel="editing = false" />
        <template v-else>
            <p class="rounded-xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed"><XMentionText :text="saved" /></p>
            <XButton size="xs" severity="neutral" scheme="ghost" class="self-start" @click="edit">Edit</XButton>
        </template>
    </div>
</template>
```

## Accessibility

The box is a text area named by `label`. While the list of people is open, focus stays in the text: the up and down arrows move through the list, and screen readers hear each person as it is reached. Enter or Tab picks one, and Escape closes the list and leaves the @ as text. A status message says how many people match.

The @ button starts a mention where the caret is. Shortcuts are ⌘Enter on a Mac and Ctrl+Enter elsewhere, and the hint beside the button says which.

## Motion

The list of people pops in under the @. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. See [Project settings](/docs/settings#motion).
