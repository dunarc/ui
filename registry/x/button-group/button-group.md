# XButtonGroup, XButtonGroupText

Joins related buttons and inputs into a single control.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';
</script>

<template>
    <XButtonGroup aria-label="Invoice actions">
        <XButton severity="secondary">Edit</XButton>
        <XButton severity="secondary">Duplicate</XButton>
        <XButton severity="secondary">Archive</XButton>
    </XButtonGroup>
</template>
```

Size, color and shape are set on the buttons themselves, so give every button in a group the same `size`. Four or five short buttons is about the most that fits on a phone.

Button groups are for actions. If people are picking a view or a period, use XSelectButton.

## Split button

Pair a main action with a menu of alternatives.

```html
<XButtonGroup aria-label="Send invoice">
    <XButton>Send invoice</XButton>
    <XDropdownMenu>
        <template #trigger>
            <XButton icon aria-label="More ways to send">
                <ChevronDown class="size-4" :stroke-width="1.5" />
            </XButton>
        </template>
        <XDropdownMenuItem>Send later</XDropdownMenuItem>
        <XDropdownMenuItem>Send a test to me</XDropdownMenuItem>
        <XDropdownMenuItem>Copy payment link</XDropdownMenuItem>
    </XDropdownMenu>
</XButtonGroup>
```

## Size

Set the same `size` on every button.

```html
<div class="flex flex-col items-center gap-5">
    <XButtonGroup v-for="size in sizes" :key="size" :aria-label="`Size ${size}`">
        <XButton severity="secondary" :size="size">Day</XButton>
        <XButton severity="secondary" :size="size">Week</XButton>
        <XButton icon severity="secondary" :size="size" aria-label="Add">
            <Plus class="size-4" :stroke-width="1.5" />
        </XButton>
    </XButtonGroup>
</div>
```

## Vertical

Use `orientation="vertical"` to stack the buttons.

```html
<XButtonGroup orientation="vertical" aria-label="Zoom">
    <XButton icon severity="secondary" aria-label="Zoom in">
        <Plus class="size-4" :stroke-width="1.5" />
    </XButton>
    <XButton icon severity="secondary" aria-label="Zoom out">
        <Minus class="size-4" :stroke-width="1.5" />
    </XButton>
</XButtonGroup>
```

## Nested groups

Nest groups to add space between sets of buttons. On phones they wrap onto the next line.

```html
<XButtonGroup aria-label="Message">
    <XButtonGroup>
        <XButton icon severity="secondary" aria-label="Back">
            <ArrowLeft class="size-4" :stroke-width="1.5" />
        </XButton>
    </XButtonGroup>
    <XButtonGroup>
        <XButton severity="secondary">Archive</XButton>
        <XButton severity="secondary">Report</XButton>
    </XButtonGroup>
    <XButtonGroup>
        <XButton severity="secondary">Snooze</XButton>
        <XButton icon severity="secondary" aria-label="More">
            <MoreHorizontal class="size-4" :stroke-width="1.5" />
        </XButton>
    </XButtonGroup>
</XButtonGroup>
```

## With an input

Inputs stretch to fill the group. Use an `aria-label` here, since a visible `label` would end up inside the group.

```html
<XButtonGroup class="max-w-xs">
    <XInput
        v-model="search"
        aria-label="Search customers"
        placeholder="Search customers"
    />
    <XButton icon severity="secondary" aria-label="Search">
        <Search class="size-4" :stroke-width="1.5" />
    </XButton>
</XButtonGroup>
```

## With text

Use `XButtonGroupText` for the part of a value that never changes. To add a label, hint or error, wrap the group in XField and pass `control` to the input.

```html
<XField
    v-slot="{ control }"
    label="Shop address"
    hint="You can change it later"
    class="max-w-xs"
>
    <XButtonGroup>
        <XButtonGroupText>https://</XButtonGroupText>
        <XInput v-model="shop" v-bind="control" />
        <XButtonGroupText>.shop.com</XButtonGroupText>
    </XButtonGroup>
</XField>
```

## With a select

Handy for an amount and its unit.

```html
<XButtonGroup class="max-w-60">
    <XInput v-model="weight" aria-label="Weight" inputmode="decimal" />
    <XSelect v-model="unit" aria-label="Unit" :options="units" />
</XButtonGroup>
```

## XButtonGroup props

| Prop | Purpose | Default |
| --- | --- | --- |
| `orientation` | `horizontal` or `vertical` | `horizontal` |
| `class` | Classes for the group, such as `max-w-xs` | |

## XButtonGroupText props

| Prop | Purpose | Default |
| --- | --- | --- |
| `for` | The `id` of a field. Makes the text its label | |
| `class` | Classes for the text | |

## Slots

| Slot | Purpose |
| --- | --- |
| `default` of XButtonGroup | XButton, XInput, XSelect, XButtonGroupText, a menu, or more groups |
| `default` of XButtonGroupText | Text or one icon |

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Moves to the next button or field in the group |
| `Enter`, `Space` | Press the button |

## Accessibility

Screen readers announce the group by its `aria-label`. Add one whenever the buttons don't make sense on their own, such as a plus and a minus:

```html
<XButtonGroup aria-label="Zoom">
    <XButton icon severity="secondary" aria-label="Zoom in"><Plus class="size-4" :stroke-width="1.5" /></XButton>
    <XButton icon severity="secondary" aria-label="Zoom out"><Minus class="size-4" :stroke-width="1.5" /></XButton>
</XButtonGroup>
```
