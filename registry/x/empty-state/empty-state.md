# XEmptyState

Tells people why a page or list is empty, and what they can do about it.

```vue
<script setup lang="ts">
import { Users } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <XEmptyState
        :icon="Users"
        title="No customers yet"
        description="Add your first customer to start sending invoices."
    >
        <template #action><XButton>Add customer</XButton></template>
    </XEmptyState>
</template>
```

## Icon styles

Pick a frame for the icon with `icon-variant`.

```html
<div class="grid w-full grid-cols-2 sm:grid-cols-3">
    <XEmptyState
        v-for="style in (['box', 'frame', 'soft', 'gradient', 'solid', 'ring'] as const)"
        :key="style"
        variant="compact"
        :icon="Search"
        :icon-variant="style"
        :title="style"
    />
</div>
```

## Colors

Use `tone` when the color says something, such as `danger` for an error or `success` when everything is done.

```html
<div class="grid w-full items-start sm:grid-cols-2">
    <XEmptyState
        variant="compact"
        :icon="CloudOff"
        icon-variant="ring"
        tone="danger"
        title="Could not load invoices"
        description="Check your connection and try again."
    >
        <template #action><XButton size="sm" severity="secondary">Try again</XButton></template>
    </XEmptyState>
    <XEmptyState
        variant="compact"
        :icon="CircleCheck"
        icon-variant="soft"
        tone="success"
        title="All caught up"
        description="There is nothing left to review today."
    />
</div>
```

## Illustrations

Choose one of four illustrations. Your icon is shown on top as a badge.

```html
<div class="grid w-full sm:grid-cols-2">
    <XEmptyState variant="compact" illustration="cloud" :icon="Upload" title="No uploads yet" />
    <XEmptyState variant="compact" illustration="box" :icon="Package" title="No orders yet" />
    <XEmptyState variant="compact" illustration="documents" :icon="FileText" title="No documents yet" />
    <XEmptyState variant="compact" illustration="credit-card" :icon="CreditCard" title="No cards yet" />
</div>
```

## File types

Show a file instead of an icon. There are twelve types, each in `solid`, `outline` and `gray`.

```html
<div class="grid w-full grid-cols-2 sm:grid-cols-3">
    <XEmptyState variant="compact" file="pdf" title="No receipts" />
    <XEmptyState variant="compact" file="xls" file-variant="outline" title="No price lists" />
    <XEmptyState variant="compact" file="zip" file-variant="gray" title="No backups" />
    <XEmptyState variant="compact" file="folder" title="No folders" />
    <XEmptyState variant="compact" file="image" file-variant="outline" title="No photos" />
    <XEmptyState variant="compact" file="audio" file-variant="gray" title="No recordings" />
</div>
```

## Avatars

Surround the icon with up to nine people. Each one needs a `name`, and a `src` if you have a photo. Without a photo, the initials are shown.

```html
<XEmptyState
    :icon="UserPlus"
    :avatars="people"
    title="No team members yet"
    description="Invite the people you work with."
>
    <template #action><XButton>Invite people</XButton></template>
</XEmptyState>
```

## Avatar row

With `avatar-layout="row"`, up to six avatars line up on either side of the icon.

```html
<XEmptyState
    :icon="Messages"
    :avatars="people"
    avatar-layout="row"
    title="Start a conversation"
    description="Messages with your customers show up here."
>
    <template #action><XButton>New message</XButton></template>
</XEmptyState>
```

## Avatar grid

Two slowly moving rows, which work well for app logos. The animation is off for people who prefer reduced motion.

```html
<XEmptyState
    :avatars="apps"
    avatar-layout="grid"
    title="No apps connected"
    description="Connect the tools you already use."
>
    <template #action>
        <XButton><Plus class="size-4" :stroke-width="1.5" />Connect an app</XButton>
    </template>
</XEmptyState>
```

## Background pattern

Add a subtle pattern behind the icon, and set its size with `pattern-size`.

```html
<div class="grid w-full sm:grid-cols-2">
    <XEmptyState
        v-for="pattern in (['circle', 'square', 'grid', 'grid-check'] as const)"
        :key="pattern"
        :icon="Search"
        :pattern="pattern"
        :title="pattern"
        size="md"
    />
</div>
```

## Actions and links

Put your buttons in the `action` slot. If the text needs a link, use the `description` slot.

```html
<XEmptyState :icon="SearchX" title="No invoices found" title-as="h3">
    <template #description>
        Nothing matches "Vendor 12". Try another word, or
        <XLink underline href="#actions-and-links">read how search works</XLink>.
    </template>
    <template #action>
        <XButton severity="secondary">Clear search</XButton>
        <XButton>New invoice</XButton>
    </template>
</XEmptyState>
```

## Empty charts and cards

On a dashboard, XEmptyOverlay often works better. It puts the message on top of a faded preview, so people can see what the card will look like:

```html
<XCard title="Sales">
    <XEmptyOverlay :icon="TrendingUp" title="No sales yet">
        <XSkeleton shape="block" class="h-40" />
    </XEmptyOverlay>
</XCard>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `title` | What is missing | Required |
| `title-as` | The tag of the title. Use a heading when it names a page or section | `p` |
| `description`, `eyebrow` | What to do about it, and a small line above the title | |
| `icon` | An icon component | `Inbox` |
| `icon-variant` | `box`, `frame`, `soft`, `gradient`, `solid` or `ring` | `box` |
| `tone` | `neutral`, `primary`, `success`, `warning`, `danger` or `info` | `neutral` |
| `illustration` | `cloud`, `box`, `documents` or `credit-card` | |
| `file` | `pdf`, `doc`, `xls`, `csv`, `ppt`, `txt`, `zip`, `folder`, `image`, `video`, `audio` or `code` | |
| `file-variant` | `solid`, `outline` or `gray` | `solid` |
| `avatars` | People or apps: `{ name, src? }[]` | |
| `avatar-layout` | `rings`, `row` or `grid` | `rings` |
| `pattern` | `none`, `circle`, `square`, `grid` or `grid-check` | `none` |
| `pattern-size` | `sm`, `md` or `lg` | `md` |
| `size` | `sm`, `md` or `lg` | From `variant` |
| `variant` | `default`, `compact` with less space, `panel` with a dashed border, `widget` for a small card, or `fill` for the full height | `default` |
| `align` | `center` or `start` | `center` |

## Slots

| Slot | Purpose |
| --- | --- |
| `action` | One or two buttons |
| `description` | Text with a link, in place of `description` |
| `media` | Your own picture, in place of the icon |

## Accessibility

Icons, illustrations and avatars are hidden from screen readers, so make sure the title makes sense by itself. When the empty state is the main content of a page, turn the title into a heading:

```html
<XEmptyState title="No customers yet" title-as="h2" />
```
