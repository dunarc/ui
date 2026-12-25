# XDatePicker

Date, date and time, time, or a date range.

```vue
<script setup lang="ts">
import { XDatePicker } from '@/components/x/date-picker';
</script>

<template>
    <XDatePicker v-model="form.due_on" label="Due date" />
</template>
```

The value is plain text that Laravel reads as it is: `2026-12-06` for a date. Empty is `null`.

## A date

Today is underlined, and the month and year menus jump straight to another month.

```html
<XDatePicker v-model="due" label="Due date" />
```

## A date and a time

With `mode="datetime"`, the hour and minute sit under the calendar. The value is `2026-12-06T09:30`, and picking another day keeps the time.

```html
<XDatePicker v-model="starts" label="Starts" mode="datetime" />
```

## A time only

With `mode="time"` there is no calendar, and the value is `09:30`.

```html
<XDatePicker v-model="opens" label="Opens at" mode="time" />
```

## A date range

In range mode, `v-model` only changes once both dates are picked, so you never have to handle half a range:

```html
<XDatePicker v-model="period" label="Period" mode="range" />
```

```ts
const period = ref({ start: '2026-12-01', end: '2026-12-31' });
```

## Range presets

`presets` adds quick choices beside the calendar: Today, Last 7 days, Last 30 days, This month and Last month. Picking one sets the range and closes the calendar.

```html
<XDatePicker v-model="period" label="Period" mode="range" presets />
```

To choose your own, pass a list. Use the names `today`, `last-7-days`, `last-30-days`, `this-week`, `last-week`, `this-month`, `last-month`, `this-year` and `last-year`, or give a label and a range:

```ts
const presets: XDatePresetOption[] = [
    'last-7-days',
    'this-month',
    { label: 'This quarter', range: () => ({ start: '2026-10-01', end: '2026-12-31' }) },
];
```

A preset that reaches past `min` or `max` is turned off. The table's date filter counts its ranges the same way, so both always agree.

## Date presets

A single date takes presets too. They sit above the calendar, and picking one sets the day and closes it. `true` shows Today, Tomorrow, Next Friday, In 2 weeks and End of month.

```html
<XDatePicker v-model="due" label="Due date" :presets="['next-friday', 'in-2-weeks', 'end-of-month']" />
```

Use the names `today`, `tomorrow`, `next-monday`, `next-friday`, `in-1-week`, `in-2-weeks` and `end-of-month`, or give a label and a day, such as `{ label: 'Launch day', date: () => '2027-03-01' }`. "Next Friday" on a Friday is a week away. A preset on a day that can't be picked is turned off.

## Your own button

The `trigger` slot puts your own button in place of the field, such as a small chip in a form that reads like a sentence. It gets `display`, the picked date as text, and `placeholder`. Give the button an `aria-label` when its text alone does not say what it is.

```vue
<script setup lang="ts">
import { Calendar } from '@dunarc/icons';
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const due = ref<XDateValue>(null);
</script>

<template>
    <XDatePicker v-model="due" :presets="['next-friday', 'in-2-weeks', 'end-of-month']">
        <template #trigger="{ display }">
            <button type="button" class="inline-flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-sm" :aria-label="display ? `Due date, ${display}` : 'Due date'">
                <Calendar class="size-4 text-muted-foreground" />
                {{ display || 'Due date' }}
            </button>
        </template>
    </XDatePicker>
</template>
```

## Limit the days

`min` and `max` are the first and last day that can be picked. Days outside them are faded and can't be picked. They do not limit the time.

```html
<XDatePicker v-model="delivery" label="Delivery date" min="2026-12-14" max="2027-01-31" />
```

## Block some days

`disabled-dates` takes a function that gets each day as `2026-12-25` and returns `true` to block it, such as weekends and public holidays:

```html
<XDatePicker v-model="delivery" label="Delivery date" :disabled-dates="closed" />
```

```ts
const holidays = ['2026-12-25', '2026-12-26', '2027-01-01'];
const closed = (day: string) => [0, 6].includes(new Date(`${day}T12:00`).getDay()) || holidays.includes(day);
```

Blocked days are struck through and can't be picked. The arrow keys still move through them, so keyboard users keep their place. In a range, neither end can be a blocked day, but the range can cross them, so a weekly report still covers the weekend. If a booking must not cross a blocked day, check that in your Laravel validation. Check blocked days on the server either way, because the picker only helps people choose.

## Say why a day is blocked

Return text instead of `true` and the day is blocked with that text as its reason. It shows in a tooltip when someone points at the day or reaches it with the arrow keys:

```html
<XDatePicker v-model="delivery" label="Delivery date" :disabled-dates="closed" />
```

```ts
const holidays: Record<string, string> = {
    '2026-12-25': 'Public holiday: Christmas Day',
    '2026-12-26': 'Public holiday: Boxing Day',
    '2026-12-28': 'Public holiday: Boxing Day, moved from Saturday',
    '2027-01-01': "Public holiday: New Year's Day",
};

const closed = (day: string) => holidays[day] ?? ([0, 6].includes(new Date(`${day}T12:00`).getDay()) ? 'Weekend: we deliver Monday to Friday' : false);
```

Holidays are checked first, so a holiday that falls on a weekend gives the holiday's name. Return `true` for a day that needs no reason. Keep the text short, as it sits in a small bubble above the day.

## Two months

`:months="2"` shows two months side by side, which makes a range across the end of a month easier to pick. Phones always show one.

```html
<XDatePicker v-model="stay" label="Stay" mode="range" :months="2" />
```

## 12-hour clock and minute steps

`hour-cycle="12"` shows AM and PM, and `minute-step` lists fewer minutes. Only what people see changes: the value is still `2026-12-06T21:30`.

```html
<XDatePicker v-model="starts" label="Starts" mode="datetime" hour-cycle="12" :minute-step="15" />
```

## Clearable

`clearable` adds a button that sets the value back to `null`.

```html
<XDatePicker v-model="due" label="Due date" clearable />
```

## Errors from Laravel

Pass the error from Inertia's form, and it shows under the field in place of the hint. Screen readers hear it with the field.

```html
<XDatePicker v-model="form.due_on" label="Due date" :error="form.errors.due_on" required />
```

```php
$request->validate([
    'due_on' => ['required', 'date', 'after:issued_on'],
]);
```

## Plain HTML forms

With `name`, the picker adds hidden inputs, so a normal form submit sends the value with no extra code. A range sends `period[start]` and `period[end]`.

```html
<form method="post" action="/reports" class="flex flex-col gap-4">
    <XDatePicker name="period" mode="range" label="Period" />
    <XButton type="submit">Run report</XButton>
</form>
```

```php
$request->validate([
    'period.start' => ['required', 'date'],
    'period.end' => ['required', 'date', 'after_or_equal:period.start'],
]);
```

## Keyboard

| Key | What it does |
| --- | --- |
| `←` `→` | The day before or after |
| `↑` `↓` | The same day a week back or ahead |
| `Page Up`, `Page Down` | The month before or after. With `Shift`, the year |
| `Home`, `End` | The start or end of the week |
| `Enter`, `Space` | Picks the day |
| `Esc` | Closes the calendar without picking |

## Change the default

Set the clock and minute step for every picker in `config.ts`. A picker that sets its own still wins.

```ts
components: {
    datePicker: { hourCycle: '12', minuteStep: 15 },
},
```

## Time zones

You get the date and time exactly as they were picked, without a time zone. If you store times in UTC, convert them on the server. In Laravel:

```php
$startsAt = Carbon::parse($request->starts_at, $user->timezone)->utc();
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | `2026-12-06`, `2026-12-06T09:30`, `09:30`, or `{ start, end }` for a range. Empty is `null` | `null` |
| `mode` | `date`, `datetime`, `time` or `range` | `date` |
| `min`, `max` | First and last day allowed. They do not limit the time | |
| `disabled-dates` | A function that returns `true` for days that can't be picked, or text that says why | |
| `presets` | Quick choices: `true` for the usual list, or your own list. Ranges and single dates each have their own | |
| `months` | `1` or `2` months side by side. Phones show one | `1` |
| `hour-cycle` | `24` or `12`. Only changes what is shown | `24` |
| `minute-step` | Minutes between the choices | `1` |
| `clearable` | Adds a clear button | `false` |
| `name` | Adds hidden inputs for plain HTML forms | |
| `placeholder` | Text when empty | Pick a date |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` | |

## Accessibility

The field is a button named by its label and the value, such as "Due date, 18 Dec, 2026", and the calendar opens on the picked day. Screen readers hear each day in full, such as "Friday, December 18, 2026", and blocked or out-of-range days are announced as unavailable. A blocked day's reason is read with it when the day gets keyboard focus. Presets are a group named "Quick ranges", and the one that matches the current range is marked as pressed.
