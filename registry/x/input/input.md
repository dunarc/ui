# XInput

Single-line text input with its label, hint and error.

```vue
<script setup lang="ts">
import { XInput } from '@/components/x/input';
</script>

<template>
    <XInput v-model="email" label="Email" type="email" autocomplete="email" :error="errors.email" required />
    <XInput v-model="password" label="Password" type="password" autocomplete="current-password" />
    <XInput v-model="search" aria-label="Search" placeholder="Search">
        <template #leading><Search :stroke-width="1.5" /></template>
    </XInput>
</template>
```

Typing always gives a string, even with `type="number"`. Other attributes, such as `name`, `inputmode`, `maxlength` and `autocomplete`, go to the `<input>`, and so do listeners. Call `focus()` through a template ref.

## Label and hint

Every input needs a `label`. A hint under it explains what the value is for or what shape it takes. A placeholder can show an example, but it is not a label, because it disappears as soon as someone starts typing.

```html
<XInput v-model="email" label="Email" type="email" placeholder="ada@example.com" hint="We only use it for receipts." autocomplete="email" />
```

Where there is no room for a visible label, such as in a search bar, give it an `aria-label` instead, so screen readers still have a name to read.

## Error

`error` replaces the hint, turns the border red and tells screen readers the value is wrong. Say what to do about it, not only what went wrong. With [useXForm](/docs/forms), pass `form.errors.email` and the message appears after the server answers.

```html
<XInput v-model="email" label="Email" type="email" error="Enter a full email address, such as ada@example.com." />
```

## Required and optional

`required` adds a red asterisk and tells screen readers the field is needed. It does not check anything by itself, so validate on the server as usual. In a form where nearly every field is required, mark the few that are not with `optional` instead, which is easier to read than a row of asterisks.

```html
<XInput v-model="name" label="Full name" autocomplete="name" required />
<XInput v-model="company" label="Company" autocomplete="organization" optional />
```

## Icons

Put an icon in the `leading` or `trailing` slot and it is sized and coloured for you. Icons are only decoration, so the label must still say what the field is.

```html
<XInput v-model="search" label="Search" placeholder="Search customers">
    <template #leading><Search :stroke-width="1.5" /></template>
</XInput>
<XInput v-model="card" label="Card number" inputmode="numeric" autocomplete="cc-number">
    <template #trailing><CreditCard :stroke-width="1.5" /></template>
</XInput>
```

## Prefix and suffix

`prefix` and `suffix` show text that is part of the value's meaning but not typed, such as `https://` or a unit. They sit inside the box and light up with it on focus. The model holds only what was typed, so `example.com` stays `example.com`.

```html
<XInput v-model="website" label="Website" prefix="https://" />
<XInput v-model="weight" label="Weight" suffix="kg" inputmode="decimal" />
```

For a select or a button joined to the input, such as an amount and its currency, use [XButtonGroup](/components/button-group).

## Label link

The `label-aside` slot puts something opposite the label, usually a link to help.

```html
<XInput v-model="code" label="Promo code">
    <template #label-aside>
        <XLink href="/help/promo-codes" underline class="text-sm">Where do I find it?</XLink>
    </template>
</XInput>
```

## Clear button

`clearable` shows a button that empties the input once there is something to clear. It moves focus back to the input and sends `@clear`, so a search can reset its results.

```html
<XInput v-model="search" label="Search" clearable>
    <template #leading><Search :stroke-width="1.5" /></template>
</XInput>
```

## Character count

`counter` shows how many characters have been typed, opposite the hint. With `maxlength`, it shows the limit too, and the browser stops typing at the limit.

```html
<XInput v-model="shortName" label="Short name" hint="Shown on invoices." maxlength="20" counter />
```

## Loading

`loading` shows a spinner at the end of the input while something is being checked, such as whether a username is free. Use the hint to say what is happening and, once it is done, what was found.

```html
<XInput v-model="username" label="Username" autocomplete="username" :loading="checking" :hint="message" />
```

## Status

`status` puts a short word at the end of the box once a check is done, with a tick, or with a warning when `tone` is `danger`. It suits an address or a username that has to be free. While `loading` is on, the spinner shows in its place. Say more in the hint or the error when there is more to say.

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { XInput } from '@/components/x/input';

const address = ref('northwind-labs');
const taken = ['halcyon-studio', 'settings'];
const status = computed(() => (taken.includes(address.value) ? { label: 'Taken', tone: 'danger' as const } : { label: 'Available' }));
</script>

<template>
    <XInput v-model="address" label="Team address" prefix="halcyon.app/" :status="status" />
</template>
```

## Disabled and read only

A `disabled` input is faded, skipped by Tab and not sent with the form. Use it when the value cannot change right now, such as a plan only an owner can switch. A `readonly` input looks normal with a lock at the end. It can still be focused, selected and copied, and it is sent with the form, which suits values like an ID that people need to read or paste elsewhere.

```html
<XInput v-model="plan" label="Plan" disabled />
<XInput v-model="customerId" label="Customer ID" readonly />
```

## Sizes

`size` is `sm`, `md` or `lg`. Keep one size within a form. Small inputs suit filters above a table, and large ones a sign-in page or a single important field. The sizes follow the control height and density in your [theme](/docs/themes).

```html
<XInput v-model="small" size="sm" aria-label="Small" placeholder="Small" />
<XInput v-model="medium" aria-label="Medium" placeholder="Medium" />
<XInput v-model="large" size="lg" aria-label="Large" placeholder="Large" />
```

## With a button

Put the input and a button in a row, aligned at the bottom so the button lines up with the box and not with the label. Inside a form, Enter in the input presses the button.

```html
<form class="flex items-end gap-2" @submit.prevent="join">
    <XInput v-model="email" label="Newsletter" type="email" placeholder="ada@example.com" autocomplete="email" />
    <XButton type="submit">Join</XButton>
</form>
```

## Plain

`plain` takes away the border, background and padding, so the field reads as text, such as the title in a compose [dialog](/components/dialog#compose). Size the text with `class`, and name it with `aria-label` when there is no label.

```html
<XInput v-model="title" plain aria-label="Project name" placeholder="Project name" class="text-2xl font-semibold" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The value. Typing always gives a string | `''` |
| `label` | Names the input | |
| `hint` | Help under the input | |
| `error` | Replaces the hint and marks the input as wrong | |
| `type` | Any text type. `password` adds a show and hide button | `text` |
| `size` | `sm`, `md` or `lg` | `md` |
| `required` | Adds the asterisk and `aria-required`. Does not validate | `false` |
| `optional` | Adds “(optional)” after the label | `false` |
| `prefix`, `suffix` | Text inside the box, before or after the value | |
| `clearable` | Shows a button that empties the input | `false` |
| `counter` | Shows the number of characters, and the `maxlength` | `false` |
| `loading` | Shows a spinner at the end | `false` |
| `status` | `{ label, tone? }`: a word at the end with a tick, or a warning when `tone` is `danger` | |
| `plain` | No border, background or padding | `false` |
| `disabled` | Faded, skipped by Tab and not sent | `false` |
| `readonly` | Can be read and copied but not changed. Shows a lock | `false` |
| `autofocus`, `id` | As on a normal input. `id` is made for you when left out | |
| `class` | Applied to the `<input>` | |
| `@clear` | The clear button was pressed | |

## Slots

| Slot | Purpose |
| --- | --- |
| `leading` | An icon at the start |
| `trailing` | An icon at the end |
| `label-aside` | Something opposite the label, such as a help link |

## Accessibility

The label, hint, error and character count are all tied to the input, so screen readers read them when it gets focus, and an error also marks the input as invalid. The clear and password buttons have names and are reached with Tab after the input. The spinner marks the input as busy, and the hint says what is being checked. Text is 16px on phones, so iPhones do not zoom in when the input is focused.
