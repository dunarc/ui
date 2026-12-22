# Artisan commands

- Name the project's own commands `{{prefix}}:{domain}:{action}`, such as `{{prefix}}:orders:close-stale`, so `php artisan list {{prefix}}` shows them all.
- Use the `#[Signature]` and `#[Description]` attributes.
- `handle()` returns `self::SUCCESS` or `self::FAILURE`, and calls an Action for the real work. See [actions.md](actions.md).
