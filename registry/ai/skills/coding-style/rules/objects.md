# Objects and arrays

People still read this code, so an object should show its shape at a glance. Someone scanning it should see every key without reading along a long line. This applies to TypeScript files and to the `<script setup>` of Vue files, tests included.

## One key per line

An object with two or more keys puts each key on a line of its own, however short the line would be. An object with one key may stay on one line, such as `{ ids }` or `{ preserveScroll: true }`. A nested object follows the same rule at its own level.

```ts
router.post(bulk.url(), {
    ids: selected.value,
    action: 'archive',
});
```

Never put several keys on one line:

```ts
router.post(bulk.url(), { ids: selected.value, action: 'archive' });
```

The formatter keeps an object on several lines once you have started it that way, with a line break after `{`. It only splits an object by itself when the line grows too long, and it leaves short nested objects on one line, so split them yourself.

## Shorthand names may stay on one line

An object made only of shorthand names may stay on one line while it fits, because each name is already a variable declared above it:

```ts
return { open, stage, start };

defineExpose({ reset, isDefault });
```

Once one key is written out in full, such as `appearance: current` or a function, the object spans lines like any other:

```ts
return {
    appearance: current,
    set,
    preview,
    reset,
    isDefault,
};
```

## Rows in a list

A list of similar items, such as the options of a menu, may keep each item on one line while every item is small: two keys, each holding a plain value such as a string, a number, a boolean or a variable. The list then reads like a table.

```ts
const themes = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
];
```

Once an item has a third key, or a value that is an array, a call or a function, every item in the list spans lines:

```ts
const sorts = [
    {
        value: 'updated',
        label: 'Last updated',
        direction: 'desc',
    },
    {
        value: 'name',
        label: 'Name',
        direction: 'asc',
    },
];
```

## Destructuring stays on one line

Destructuring takes values out of an object rather than building one, so it stays on one line while it fits, such as `const { data, meta } = props.projects;`.

## No aligned colons

Keys are not lined up on their colons, unlike the `=>` arrows in PHP. The formatter removes that alignment, so write `key: value` with one space.

## Brackets and commas

- When the object is the last argument of a call, its `{` stays at the end of the call's line, and `})` closes both on a line of its own, level with the line that opened them.
- When a call takes two objects, the formatter puts every argument on a line of its own:

```ts
router.post(
    bulk.url(),
    {
        ids: selected.value,
        action: 'archive',
    },
    {
        preserveScroll: true,
        onSuccess: () => (selected.value = []),
    },
);
```
- Every line of a multi-line object ends with a comma, the last one too, so adding a key changes one line.

## An object never sits inside a ternary

Once an object has two or more keys it spans several lines. Inside a ternary, the formatter then indents it by 14 or 18 spaces, which breaks the 4-space rule. Take the object out of the ternary:

**When one branch is an object, use `if`:**

```ts
if (answer.available) {
    status.value = {
        label: 'Available',
        tone: 'success',
    };
} else {
    status.value = null;
}
```

**When a list adds an item only sometimes, name the item first:**

```ts
const actionsColumn = {
    key: 'actions',
    label: 'Actions',
    class: 'w-12 [&]:text-[0px]',
};

const columns = computed(() => [
    { key: 'person', label: 'Person' },
    { key: 'role', label: 'Role' },
    ...(runs.value ? [actionsColumn] : []),
]);
```

Not this. Once its keys are split one per line, the formatter lines them up under the `?`, off the 4-space steps:

```ts
status.value = answer.available ? { label: 'Available', tone: 'success' } : null;
```

A ternary that picks between plain values stays as it is: `problem.value = answer.available ? null : answer.message;`.

## Arrays

A short array of plain values stays on one line, such as `['draft', 'active']` or `[first, second]`. Once its items are objects or long calls, put one item per line, and each object follows the rule above.
