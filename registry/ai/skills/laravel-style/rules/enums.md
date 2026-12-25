# Enums

- Backed enums live in `app/Enums`. Case names and stored values are the same `UPPER_SNAKE_CASE` string.
- Every enum has `label(): string` for the text people see.
- Read the stored value with `enum_value()` from `Illuminate\Support`, rather than `->value`.
- Pages get an enum as `{ value, label }`.
- Validate an enum with `Rule::enum()`. See [form-requests.md](form-requests.md).

```php
enum OrderStatus: string
{
    case PENDING = 'PENDING';
    case PAID = 'PAID';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Pending',
            self::PAID => 'Paid',
        };
    }
}
```
