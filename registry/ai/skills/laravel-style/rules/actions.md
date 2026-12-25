# Actions

- State changes and anything with more than one step live in `app/Actions`, one class per job with one public `handle()` method.
- Controllers, commands and listeners call the same Action, so the rules live in one place.
- Writes that must succeed or fail together run in a database transaction.
