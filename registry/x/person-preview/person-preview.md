# XPersonPreview

A person's photo and name, with their contact details on hover.

```vue
<script setup lang="ts">
import { XPersonPreview } from '@/components/x/person-preview';
</script>

<template>
    <XPersonPreview :person="{ name: 'Ada Lovelace', role: 'Engineer', email: 'ada@example.com', presence: 'online' }" href="/team/1" />
</template>
```

The card shows the department, email and phone when the person has them, with a button that copies the phone number. Phones can't hover, so give it an `href` when the details matter. A tap then opens the person's page.

## Custom details

`details` adds lines under the built-in ones. Each has an `icon`, the `text` and, if it should be a link, an `href`. Use it for things that help someone decide how to reach the person, such as their city and local time.

```html
<XPersonPreview :person="ada" :details="[{ icon: MapPin, text: 'London, 14:20' }]" />
```

Keep it to two or three lines. A card that needs more is better as the person's page.

## Actions

The `actions` slot puts buttons under the details, such as Message or View profile. Use small buttons, and let the main one grow to fill the row.

```html
<XPersonPreview :person="ada">
    <template #actions>
        <XButton size="sm" class="flex-1" @click="message(ada)">
            <template #leading><MessageCircle class="size-4" :stroke-width="1.5" /></template>
            Message
        </XButton>
        <XButton size="sm" scheme="outline" severity="secondary" as-child><a href="/team/1">View profile</a></XButton>
    </template>
</XPersonPreview>
```

The slot gets the `person`, which helps when the preview sits in a table row.

## Custom card

The `card` slot replaces everything in the card, and keeps the name, the hover and the keyboard behaviour. Put your own component in it, such as a card with a cover and numbers for a marketplace. `card-class` changes the card itself, such as its width or padding.

```html
<XPersonPreview :person="ada" card-class="overflow-hidden">
    <template #card="{ person }">
        <StaffCard :person="person" />
    </template>
</XPersonPreview>
```

StaffCard here is your own component. Its cover runs to the edges of the card with negative margins, and `overflow-hidden` rounds its top corners:

```vue
<template>
    <div class="-mx-4 -mt-4 h-14 bg-muted" />
    <XAvatar :name="person.name" size="lg" class="-mt-7 ring-4 ring-popover" />
    <p class="mt-3 font-semibold">{{ person.name }}</p>
    <p class="text-muted-foreground">Joined in 2024</p>
</template>
```

## Loading

Fetch the details only when someone opens the card. `@open` fires each time it opens, and `loading` shows placeholders under the name until the details arrive.

```html
<XPersonPreview :person="person" :loading="loading" @open="loadDetails" />
```

With Laravel, keep the list light and fetch the rest from a small JSON route:

```ts
async function loadDetails() {
    if (person.value.email) return;
    loading.value = true;
    const response = await fetch(`/team/${person.value.id}/card`);
    person.value = { ...person.value, ...(await response.json()) };
    loading.value = false;
}
```

## Sizes and presence

`size` is `xs`, `sm` or `md`, for dense tables, lists and headers. `presence` puts a dot on the photo for `online`, `away`, `busy` or `offline`, and screen readers hear it after the name. `avatar-only` hides the name next to the photo, but screen readers still read it.

```html
<XPersonPreview :person="ada" size="xs" />
<XPersonPreview :person="ada" />
<XPersonPreview :person="ada" size="md" />
```

```html
<XPersonPreview v-for="person in team" :key="person.name" :person="person" size="md" avatar-only />
```

## Props

| Prop | Purpose |
| --- | --- |
| `person` | `{ name, src?, role?, department?, email?, phone?, presence? }`. `phone` is text or `{ formatted, e164 }`. `presence` is `online`, `away`, `busy` or `offline` |
| `href` | Their page |
| `size` | `xs`, `sm` or `md` (`sm`) |
| `avatar-only` | Hides the name, but screen readers still read it |
| `details` | More lines in the card: `{ icon?, text, href? }[]` |
| `loading` | Placeholders instead of the details |
| `plain` | No card on hover |
| `card-class` | Added to the card, such as `w-80` |
| `class` | Added to the name and photo |
| `@open` | The card opened |

## Slots

| Slot | What goes in it |
| --- | --- |
| `actions` | Buttons under the details. Gets `person` |
| `card` | Everything in the card. Gets `person` |

## Accessibility

The name is a link to the person's page, or a button when there's no page. The card opens when the pointer rests on it or when it gets keyboard focus. When the card has links or buttons, Down arrow moves focus into it. Tab and Shift Tab move through them, Tab past the last one moves on through the page, and Escape goes back to the name. Screen readers hear this on the name, along with the role and presence.
