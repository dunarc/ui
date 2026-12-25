# Method chains

A chain is two or more method calls in a row, such as `$query->where(...)->first()`. Reading a property, such as `$invitation->team->name`, does not count as a call.

These rules are for the chain a statement, a `return` or an array value is made of. A short chain passed as an argument, such as `$request->string('name')->toString()`, stays as it is.

A longer chain passed as an argument gets a name first, so the call it goes into stays on one line:

```php
$areas = Project::query()
    ->visibleTo($user)
    ->whereNotNull('area')
    ->distinct()
    ->orderBy('area')
    ->get(['area'])
    ->map(fn (Project $project): string => $project->area ?? '')
    ->all();

return array_values($areas);
```

## One line while it is short

A chain stays on one line when the whole line, indentation included, is 100 characters or fewer and no call takes a closure:

```php
'projects' => Project::query()->visibleTo($user)->notArchived()->count(),
```

## Otherwise one call per line

The first call stays with what the chain starts from, such as `$user->pinnedProjects()`, `$this->belongsToMany(User::class)` or `Project::query()`. Every call after it goes on a line of its own, one step in, starting with `->`. The `;` or `,` that ends the statement follows the last call:

```php
return $this->belongsToMany(User::class)
    ->using(Membership::class)
    ->as('membership')
    ->withPivot('role')
    ->withTimestamps();
```

A call that takes a closure splits the chain even when the line is short, so the closure is never hidden in the middle of a line:

```php
$taken = self::query()
    ->where('slug', $slug)
    ->when($except, fn ($query) => $query->whereKeyNot($except->getKey()))
    ->exists();
```

## Closures and arrays inside a chain

A closure or an array argument opens at the end of its call's line. Its body goes one step further in, and it closes level with the `->` that opened it:

```php
'pinned' => $user->pinnedProjects()
    ->notArchived()
    ->limit(8)
    ->get(['projects.id', 'number', 'name', 'colour'])
    ->map(fn (Project $project): array => [
        'key'    => $project->key,
        'name'   => $project->name,
        'colour' => $project->colour,
    ])
    ->all(),
```

In a test, the page a closure checks may stand on its own after `=>`, with every check below it:

```php
$this->actingAs($user)
    ->get(route('activity'))
    ->assertInertia(fn ($page) => $page
        ->component('Activity')
        ->has('events', 3));
```

## Pest expectations read in pairs

An `expect()` chain is the one exception to one call per line. `expect(...)` and each `->and(...)` keep their check beside them, so each line reads as one expectation:

```php
expect($team->hasMember($kofi))->toBeFalse()
    ->and($theirs->fresh()->owner_id)->toBe($zainab->id)
    ->and($comment->edited_at)->not->toBeNull();
```

A value that needs a long chain of its own gets a name before the `expect()`, as any argument does.

## Two calls may stay together

A chain of two calls, where one of them opens an array or a closure over several lines, stays together. The first call only names what the second works on, or the second only finishes the first:

```php
$member = User::query()->firstOrCreate(['email' => $person['email']], [
    'name'      => $person['name'],
    'job_title' => $person['job'],
]);
```

```php
$this->forceFill([
    'accepted_at'  => null,
    'cancelled_at' => null,
])->save();
```

Three calls or more split, one per line, even when only the last opens below. That includes route groups:

```php
Route::prefix('settings')
    ->name('settings.')
    ->group(function () {
        // ...
    });
```

Never half and half, with some calls on the first line and the rest below it:

```php
'pinned' => $user->pinnedProjects()->notArchived()->limit(8)->get(['projects.id', 'number', 'name', 'colour'])
    ->map(fn (Project $project): array => [
        // ...
    ])
    ->all(),
```

## A long chain in a ternary gets a name

A ternary breaks after its `?` and `:` when it is long. See [arrays.md](arrays.md). When one of its values is a chain that has to break as well, move the work into a private method with a name, and keep the array or the statement short:

```php
'notifications' => fn () => $this->notifications($user),
```

```php
/**
 * The bell's latest notifications.
 */
private function notifications(?User $user): Collection|array
{
    if ($user === null) {
        return [];
    }

    return $user->notifications()
        ->latest()
        ->limit(20)
        ->get(['id', 'data', 'read_at', 'created_at']);
}
```

Not this, where the chain breaks inside the ternary:

```php
'notifications' => fn () => $user ?
    $user->notifications()
        ->latest()
        ->limit(20)
        ->get(['id', 'data', 'read_at', 'created_at']) :
    [],
```

The rule is the same everywhere: controllers, models, Actions, tests, seeders and config.
