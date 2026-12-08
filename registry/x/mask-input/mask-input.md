# XMaskInput

Text with a fixed format, such as a card number, a plate number or a date. The spaces, dashes and slashes appear as you type.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XMaskInput } from '@/components/x/mask-input';

const card = ref('');
</script>

<template>
    <XMaskInput v-model="card" label="Card number" mask="9999 9999 9999 9999" />
</template>
```

The characters still to come stay visible in gray. If the mask only contains digits, phones open the number keyboard.

## Format

| Character | Accepts |
| --- | --- |
| `9` | A digit |
| `a` | A letter |
| `A` | A letter, turned into a capital |
| `*` | A letter or a digit |
| `?` | Everything after it is optional |
| `\` | Makes the next character a fixed one, as in `\A-999` |

Any other character is part of the format and gets filled in automatically.

```html
<div class="grid w-full max-w-sm gap-5">
    <XMaskInput v-model="plate" label="Plate number" mask="AAA-999AA" />
    <XMaskInput v-model="account" label="Account number" mask="999 999 9999" />
    <XMaskInput v-model="serial" label="Serial number" mask="a*-999-**" />
</div>
```

## Placeholder

Use a placeholder of the same length as the mask to replace the underscores. Its letters are swapped out as you type.

```html
<div class="grid w-full max-w-sm gap-5 sm:grid-cols-2">
    <XMaskInput
        v-model="birthday"
        label="Date of birth"
        mask="99/99/9999"
        placeholder="dd/mm/yyyy"
    />
    <XMaskInput
        v-model="expiry"
        label="Card expiry"
        mask="99/99"
        placeholder="mm/yy"
    />
</div>
```

## Optional characters

Anything after a `?` can be left empty.

```html
<XMaskInput
    v-model="zip"
    label="ZIP code"
    mask="99999?-9999"
    hint="The last four digits are optional"
/>
```

## Unmasked value

By default, `v-model` contains the text exactly as it's shown. Add `unmask` to get just the typed characters, which are easier to store and search.

```html
<div class="flex w-full max-w-xs flex-col gap-3">
    <XMaskInput
        v-model="account"
        unmask
        label="Account number"
        mask="999 999 9999"
    />
    <p class="text-sm text-muted-foreground">Value: {{ account || 'empty' }}</p>
</div>
```

## Complete event

`@complete` fires when the last required character is typed, which is a good moment to look something up. With `clear-incomplete`, a half-filled field is emptied when you leave it.

```html
<div class="flex w-full max-w-xs flex-col gap-3">
    <XMaskInput
        v-model="code"
        clear-incomplete
        label="Voucher"
        mask="AAAA-9999"
        @complete="found = $event"
    />
    <p role="status" class="text-sm text-muted-foreground">
        {{ found ? `Looking up ${found}` : 'Type a whole voucher' }}
    </p>
</div>
```

## Validation

A mask controls the format, but someone can still submit a half-filled field. Add a rule for it in useXForm:

```ts
const schema = z.object({
    plate: z.string().regex(/^[A-Z]{3}-\d{3}[A-Z]{2}$/, 'Enter a full plate number, such as ABC-123DE.'),
});
```

## Dates, phone numbers and money

Some formats already have their own component. Use XPhoneInput for phone numbers, XMoneyInput for amounts and XOtpInput for one-time codes.

For dates it depends. Most people can type their birthday faster than they can find it in a calendar, so a mask works well there. For a date they need to look up, use XDatePicker:

```html
<XMaskInput v-model="birthday" label="Date of birth" mask="99/99/9999" placeholder="dd/mm/yyyy" />
<XDatePicker v-model="delivery" label="Delivery date" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The text. Empty when nothing was typed | `''` |
| `mask` | The format | Required |
| `unmask` | `v-model` gets only what was typed | `false` |
| `slot-char` | Stands for each character still to type | `_` |
| `placeholder` | Replaces those characters, such as `dd/mm/yyyy` | |
| `clear-incomplete` | Empties a half-filled field when you leave it | `false` |
| `@complete` | Every required character is in. Receives the value | |
| `name` | Adds a hidden input for native forms | |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` | |

Other attributes and listeners go to the `<input>`, such as `autocomplete="cc-number"`.

## Keyboard

| Key | What it does |
| --- | --- |
| `Backspace`, `Delete` | Remove a typed character, and step over fixed ones |
| Paste | Works with or without the fixed characters. What does not fit is dropped |
