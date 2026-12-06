# XStatusBadge

A record's status, such as Paid or Overdue.

```vue
<script setup lang="ts">
import { XStatusBadge } from '@/components/x/status-badge';
</script>

<template>
    <XStatusBadge :status="invoice.status" />
    <XStatusBadge :status="{ label: 'Live', colour: 'success' }" scheme="pulse" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `status` | `{ label, colour }`. Colours: `success`, `warning`, `danger`, `info`, `neutral` |
| `scheme` | `light`, `solid`, `outline`, `dot` or `pulse` (happening now) |
| `size` | `sm` (use in tables) or `md` |
| `hide-icon` | Leaves the icon out |

## Laravel

The label and colour come from the enum, so every screen agrees.

```php
use App\Enums\Concerns\DisplaysStatus;
use App\Enums\StatusColour;

enum InvoiceStatus: string
{
    use DisplaysStatus;

    case Draft = 'draft';
    case Paid = 'paid';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Paid  => 'Paid',
        };
    }

    public function colour(): StatusColour
    {
        return match ($this) {
            self::Draft => StatusColour::Neutral,
            self::Paid  => StatusColour::Success,
        };
    }
}
```

In a resource, send `$this->status->toDisplay()`. `InvoiceStatus::options()` gives every case, ready for XSelect or a table filter.
