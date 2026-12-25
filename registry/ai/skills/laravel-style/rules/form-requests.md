# Form Requests

- Every validation has its own class in `app/Http/Requests`, never inline in a controller.
- Rules are arrays, such as `['required', 'string']`, never pipe strings.
- Any `Rule::` call makes the rules a multi-line array, with `Rule::` on its own line.
- Values from a fixed list use a backed enum with `Rule::enum()`, never `'in:draft,active'`. See [enums.md](enums.md).

```php
'status' => [
    'required',
    Rule::enum(OrderStatus::class),
],
```
