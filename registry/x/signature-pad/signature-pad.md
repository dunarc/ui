# XSignaturePad

A box to sign in. The ink gets thinner as the pen speeds up, as on paper, and people can type their name in place of drawing it.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XSignaturePad } from '@/components/x/signature-pad';

const signature = ref('');
</script>

<template>
    <XSignaturePad v-model="signature" label="Signature" signer="Amara Okafor" hint="Saved as a picture with a clear background." />
</template>
```

`v-model` holds the signature as the address of a picture, such as `data:image/png;base64,…`. Put it in an `<img>`, or save it as it is. It is empty until someone signs. The picture is cut to the ink and has no background, so it sits well on a document.

`signer` is the person's name. It fills in the typed signature, and follows a name field beside it.

## In a form

It works like the other form fields, with `label`, `hint`, `error` and `required`. With [useXForm](/components/form):

```html
<XSignaturePad v-model="form.signature" label="Signature" required :signer="form.name" :error="form.errors.signature" />
```

A plain form gets the picture in a hidden input when you add `name`. To send a file in place of text, use `signatureToFile(signature)`.

On the server, check that it is a picture before you keep it. In Laravel:

```php
$request->validate(['signature' => ['required', 'string', 'starts_with:data:image/png;base64,', 'max:500000']]);

Storage::put("signatures/{$contract->id}.png", base64_decode(Str::after($request->input('signature'), ',')));
```

## Already signed

`readonly` shows a saved signature, with who signed and when. Pass the picture or its address.

```html
<XSignaturePad readonly model-value="/signature.svg" signer="Amara Okafor" :signed-at="signedAt" label="Signature" />
```

`signed-at` takes a date from your server or an ISO string, as [Date time](/components/date-time) does.

## Initials

For a small box, such as at the foot of each page of a contract, change its shape with `ratio`, and turn off the line, the other inks and typing. `black` is one ink, `{ value: '#0d0d0d', label: 'Black' }`.

```html
<XSignaturePad v-model="initials" label="Initials" :ratio="1.5" :guide="false" :typing="false" :colors="[black]" :labels="{ here: '' }" class="w-56" />
```

## Ink

`colors` are the inks to pick from. Use dark ones, because the picture is made for white paper. In dark mode the pad shows them lighter, and the saved picture keeps the real color. With one ink, there is nothing to pick.

`pen` is the thickest the line gets, in pixels. A small pad, as on a phone, gets a finer line. For print at any size, set `format="svg"`. A typed name is still saved as PNG, because another computer may not have the same handwriting font.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The signature as the address of a picture, or empty | `''` |
| `label`, `hint`, `error`, `required` | As on other fields | |
| `signer` | The person signing | |
| `signed-at` | When it was signed, shown with `readonly` | |
| `readonly` | Only shows the signature | `false` |
| `disabled` | | `false` |
| `typing` | People can type their name in place of drawing | `true` |
| `format` | `png` or `svg`, for a drawing | `png` |
| `colors` | `{ value, label }` for each ink | Black and blue |
| `pen` | The thickest the line gets, in pixels | `4.5` |
| `font` | The font of a typed signature | The computer's handwriting font |
| `guide` | The line to sign on | `true` |
| `ratio` | Width divided by height | `2.8` |
| `name` | Adds a hidden input for a plain form | |
| `labels` | The words on it, such as for another language | |

A template ref has `clear()` and `undo()`. Set these for every pad at once with `signaturePad` in your [project settings](/docs/settings).

## Accessibility

Drawing needs a mouse, a finger or a pen, so keep `typing` on: with it, anyone can sign with the keyboard or a screen reader. Screen readers hear whether it is signed. Undo, Clear and the inks are buttons with names. For people who reduce motion, Clear empties the pad at once and does not rewind.
