# Models

- Guard instead of filling: `protected $guarded = ['id'];`, never `$fillable`.
- Columns that hold an enum are cast to it in `casts()`. See [enums.md](enums.md).
- Members go in this order: relationships, helpers, accessors and mutators, scopes, then `casts()` and `booted()`.
- A check other code asks about the model is a helper with a name, such as `isCancelled()` or `hasExpired()`, not a column comparison repeated at each call. See [arrays.md](arrays.md) for why `match` arms need them.
- Every new model gets a factory, with named states such as `Order::factory()->paid()`.
<!-- uuid -->
- New models use UUIDv7 primary keys with Laravel's `HasUuids` trait, and their migrations use `$table->uuid('id')->primary()` and `foreignUuid()`. Framework tables keep Laravel's defaults.
<!-- /uuid -->
<!-- increments -->
- New models use Laravel's auto-incrementing `id`, with `$table->id()` and `foreignId()` in migrations.
<!-- /increments -->
