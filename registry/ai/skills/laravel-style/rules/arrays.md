# Arrays

People still read this code, so an array should show its shape at a glance. Someone scanning it should see every key without reading along a long line.

## One key per line

An array with two or more keys puts each key on a line of its own, however short the line would be. An array with one key may stay on one line, such as `['ids' => $ids]`. A nested array follows the same rule at its own level.

This holds for every row in a list too, however small, because each `=>` takes room and two of them already make a line slow to read. Unlike TypeScript, PHP has no exception for short rows. Tests, seeders and config follow the same rule.

```php
return back()->with('undo', [
    'message' => "{$named} archived",
    'url'     => route('projects.bulk'),
    'method'  => 'post',
    'data'    => [
        'ids'    => $ids,
        'action' => 'unarchive',
    ],
]);
```

Never put several keys on one line:

```php
return back()->with('undo', ['message' => "{$named} archived", 'url' => route('projects.bulk'), 'method' => 'post', 'data' => ['ids' => $ids, 'action' => 'unarchive']]);
```

## A lookup is a `match`

An array written only to pick one value out of it, such as `[...][$key] ?? $fallback`, is a `match`. Its first line says what the choice depends on, and the fallback is named `default`:

```php
$example = match ($format) {
    'mdy'   => '12/19/2026',
    'ymd'   => '2026-12-19',
    default => '19/12/2026',
};
```

Never this, which reads as data until the last line:

```php
$example = [
    'dmy' => '19/12/2026',
    'mdy' => '12/19/2026',
    'ymd' => '2026-12-19',
][$format] ?? '19/12/2026';
```

When the lookup is one arm of a `match (true)`, its keys become arms of their own, so each answer sits beside its condition:

```php
$label = match (true) {
    $back === 0 && $period === 'days'  => 'Today',
    $back === 0 && $period === 'weeks' => 'This week',
    $back === 0                        => 'This month',
    $period === 'months'               => $from->format('M'),
    default                            => $from->format('M j'),
};
```

## Keep `match` conditions short

The arrows of a `match` line up after its longest condition, so one long condition pushes every answer far to the right. When a condition is long, or an arm joins two conditions with a comma, give it a name: a method on the model, beside the ones it already has, such as `hasExpired()`:

```php
return match (true) {
    $invitation === null         => 'unknown',
    $invitation->isUsedBy($user) => 'used',
    $invitation->isCancelled()   => 'cancelled',
    $invitation->hasExpired()    => 'expired',
    $user !== null               => InvitationData::belongsTo($invitation, $user) ? 'join' : 'other',
    default                      => $invitation->hasAccount() ? 'sign-in' : 'sign-up',
};
```

Not this, where one arm sets the width for all of them:

```php
return match (true) {
    $invitation === null                                                            => 'unknown',
    $invitation->accepted_at !== null, $user && $invitation->team->hasMember($user) => 'used',
    $invitation->cancelled_at !== null                                              => 'cancelled',
    $invitation->hasExpired()                                                       => 'expired',
    // ...
};
```

The method says what the check means, can be tested on its own, and is there for the next place that needs it. A query in a condition, such as `User::query()->where('email', $invitation->email)->exists()`, gets a name the same way.

## Name an array before looping over it

An array with two or more keys is never written inside `foreach (...)`. Give it a name first, so the loop reads as one line:

```php
$units = [
    'days'   => 'day',
    'weeks'  => 'week',
    'months' => 'month',
];

foreach ($units as $period => $unit) {
```

Use a local variable when one method needs the array. Use a class constant, such as `self::UNITS`, when several methods share it or it is configuration.

## Destructuring stays on one line

Destructuring takes values out of an array rather than building one, so it stays on one line:

```php
['header' => $header, 'rows' => $rows] = CsvFile::read($file);
```

## Align the arrows

Within one array, the `=>` arrows line up under each other. Pint lines them up for you, but write them aligned from the start so its changes stay small.

The arms of a `match` line up too. Pint does not line up arms that span several lines, but it keeps them aligned once you have, so align them yourself:

```php
return match ($action) {
    'delete'  => back()->with('undo', [
        'message' => "{$named} deleted",
        'url'     => route('projects.bulk.restore'),
        'method'  => 'post',
        'data'    => ['ids' => $ids],
    ]),
    'archive' => back()->with('undo', [
        'message' => "{$named} archived",
        'url'     => route('projects.bulk'),
        'method'  => 'post',
        'data'    => [
            'ids'    => $ids,
            'action' => 'unarchive',
        ],
    ]),
    default   => back()->with('success', "{$named} changed."),
};
```

## Brackets and commas

- When the array is the last argument of a call, its `[` stays at the end of the call's line, and `])` closes both on a line of its own, level with the line that opened them.
- When a call takes two or more arrays, each argument goes on a line of its own, and `);` closes the call on its own line:

```php
AccessRequest::query()->firstOrCreate(
    [
        'project_id' => $project->getKey(),
        'user_id'    => $user->id,
    ],
    ['note' => $note],
);
```

- Every line of a multi-line array ends with a comma, the last one too, so adding a key changes one line. Pint adds a missing one.

## A ternary picks a value

A ternary chooses between two values. To run one of two statements, write `if` and `else`, so a long array argument never hangs off a `?` or `:`:

```php
if ($status === ProjectStatus::Done) {
    $project->record(ActivityEvent::Completed, $user);
} else {
    $project->record(ActivityEvent::StatusChanged, $user, [
        'from' => $from->value,
        'to'   => $status->value,
    ]);
}
```

Never this:

```php
$status === ProjectStatus::Done
    ? $project->record(ActivityEvent::Completed, $user)
    : $project->record(ActivityEvent::StatusChanged, $user, [
        'from' => $from->value,
        'to'   => $status->value,
    ]);
```

When a ternary is longer than 100 characters, break it after the `?` and after the `:`, with each value on a line of its own, one step in:

```php
$heir = $request->filled('give_to') ?
    $team->members()->whereKey($request->integer('give_to'))->first() :
    $team->owner();
```

When one of the values is a chain that has to break too, give it a name instead. See [chains.md](chains.md).

## Lists

A short list without keys stays on one line, such as `['required', 'string']` or `[$first, $second]`. Once its items are arrays or long calls, put one item per line, in the same way.
