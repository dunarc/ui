# XAutocomplete

Suggests answers while someone types, and lets them keep their own text too. Use XSelect when the answer must be one of the options.

```vue
<script setup lang="ts">
import { XAutocomplete } from '@/components/x/autocomplete';

const cities = ['Lagos', 'Lahore', 'Las Palmas', 'Las Vegas', 'Lausanne', 'Lisbon', 'London'];
</script>

<template>
    <XAutocomplete v-model="city" label="City" :options="cities" />
</template>
```

`v-model` is always the text in the field. Picking a suggestion fills it in, and `@select` gives you the whole option when you need more than its label.

## Descriptions and groups

Options can be strings, or objects with a `label`, a `description` on the right and a `group` heading. `open-on-focus` shows them before anything is typed, which suits recent searches.

```html
<XAutocomplete
    v-model="search"
    aria-label="Search"
    placeholder="Search"
    open-on-focus
    :options="[
        { value: 'unpaid', label: 'Unpaid invoices', group: 'Recent' },
        { value: 'acme', label: 'Acme Ltd', group: 'Recent' },
        { value: 'reports', label: 'Reports', description: 'Page', group: 'Pages' },
        { value: 'settings', label: 'Settings', description: 'Page', group: 'Pages' },
    ]"
>
    <template #leading><Search :stroke-width="1.5" /></template>
</XAutocomplete>
```

## Custom options

The `option` slot draws each row. Its `parts` mark the letters that match, so you can keep them bold. `creatable` adds a last row that offers to create what was typed.

```html
<XAutocomplete v-model="customer" label="Customer" :options="customers" creatable @create="addCustomer">
    <template #option="{ option }">
        <XAvatar decorative size="sm" :name="option.label" />
        <span class="min-w-0">
            <span class="block truncate font-medium">{{ option.label }}</span>
            <span class="block truncate text-xs text-muted-foreground">{{ option.description }}</span>
        </span>
    </template>
</XAutocomplete>
```

## Inline completion

`inline` finishes the word in grey inside the field, without a list. Tab or the right arrow accepts it. It suits fields with one likely answer, such as the end of an email address.

```html
<XAutocomplete
    v-model="email"
    inline
    label="Email"
    type="email"
    :options="domains"
    hint="Press Tab or the right arrow to accept."
/>
```

```ts
const providers = ['gmail.com', 'yahoo.com', 'outlook.com', 'icloud.com'];
const domains = computed(() => {
    const [name, domain = ''] = email.value.split('@');

    return email.value.includes('@') ? providers.filter((provider) => provider.startsWith(domain)).map((provider) => `${name}@${provider}`) : [];
});
```

## Multiple values

`multiple` collects values as chips, and `v-model` becomes an array. Enter, a comma or leaving the field adds what was typed, even when it isn't a suggestion. A pasted list becomes one chip each, and Backspace in an empty field removes the last chip.

```html
<XAutocomplete v-model="people" multiple label="Invite people" :options="team" placeholder="Name or email" />
```

## Checking each value

`check` runs on every chip. A chip it turns down shows in red, and the field is marked as not valid until it is removed, which suits a box of email addresses.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';

const emails = ref(['segun@halcyon.studio', 'halima@']);
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
</script>

<template>
    <XAutocomplete v-model="emails" multiple label="Invite people" placeholder="Email addresses" :check="isEmail" />
</template>
```

## Async search

To load suggestions from a server, turn off `filter`, watch what is typed and set `loading` while you wait. With `multiple`, watch `v-model:query`, because `v-model` holds the chips.

```html
<XAutocomplete v-model="product" label="Product" :options="results" :filter="false" :loading="loading" />
```

```ts
let timer: ReturnType<typeof setTimeout>;

watch(product, (text) => {
    clearTimeout(timer);
    loading.value = text.length > 0;
    timer = setTimeout(async () => {
        results.value = text ? await (await fetch(`/products?search=${encodeURIComponent(text)}`)).json() : [];
        loading.value = false;
    }, 250);
});
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The text, or an array with `multiple` | `''` |
| `v-model:query` | What is being typed | |
| `options` | Strings, or `{ value, label, description?, group?, disabled? }` | `[]` |
| `filter` | Filters the options by what is typed | `true` |
| `loading` | Shows a spinner, and placeholder rows when there are no options yet | `false` |
| `open-on-focus` | Shows the options before anything is typed | `false` |
| `inline` | Finishes the word in the field, without a list | `false` |
| `multiple` | Collects several values as chips | `false` |
| `check` | With `multiple`, marks a chip in red when it returns false | |
| `creatable` | Adds a row that emits `create` | `false` |
| `create-label` | The text of that row | `Add “…”` |
| `@select` | A suggestion was picked. Receives the option | |
| `@create` | The create row was picked. Receives the text | |
| `name` | Adds hidden inputs for native forms | |
| `label`, `hint`, `error`, `placeholder`, `required`, `disabled`, `id` | As on XInput | |

Slots: `leading` for an icon, `option` for each row and `label-aside`. Other attributes, such as `type` and `inputmode`, go to the `<input>`. Call `focus()` through a template ref.

## Keyboard

| Key | What it does |
| --- | --- |
| `Down`, `Up` | Opens the list and moves through the suggestions |
| `Enter` | Picks the highlighted suggestion. With `multiple` and none highlighted, adds what was typed |
| `Escape` | Closes the list and keeps the text |
| `Tab`, `Right` | Accepts the grey ending with `inline` |
| `,` | Adds what was typed, with `multiple` |
| `Backspace` | Removes the last chip when the field is empty, with `multiple` |

## Accessibility

The field is a combobox, so screen readers announce how many suggestions there are and read the highlighted one while focus stays in the field. The grey ending of `inline` is read as a hint. Every chip has a remove button with its own name.
