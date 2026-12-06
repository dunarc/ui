# XAddressCard

A postal address with its country flag.

```vue
<script setup lang="ts">
import { XAddressCard } from '@/components/x/address-card';
</script>

<template>
    <XAddressCard title="Billing address" :address="customer.address" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `title` | Required |
| `address` | `{ line1, line2, city, state, postal_code, country }`. `country` is a two-letter code |
| `labels` | Change any label: `{ state: 'Region' }` |
| `empty` | Show blank lines with this text. They are left out by default |

Use the `actions` slot for an Edit button.
