# XPhoneInput

International phone number with a country picker.

```vue
<script setup lang="ts">
import { XPhoneInput } from '@/components/x/phone-input';
</script>

<template>
    <XPhoneInput v-model="form.phone" label="Phone" :error="errors.phone" required />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | E.164, such as `+2348012345678`. Stored numbers without the `+` are read too. Empty is `''` |
| `defaultCountry` | Defaults to `region.country` in `config.ts` |
| `name` | Adds a hidden input with the full number |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

`isPhoneValid(value)` checks a number in the browser, such as in a Zod `refine`. Blank counts as valid.

## Laravel

Adding this component to a Laravel project also adds `App\Actions\Phone\NormalizePhoneNumber` and the rule `App\Rules\PhoneNumber`. In the form request:

```php
public function rules(): array
{
    return ['phone' => ['required', new PhoneNumber]];
}

protected function prepareForValidation(): void
{
    $phone = $this->input('phone');

    if (is_string($phone)) {
        $this->merge(['phone' => (new NormalizePhoneNumber)->handle($phone) ?? $phone]);
    }
}
```

- Store phones as E.164 in a string column.
- XPhoneInput always sends the country code, so this needs no default country. For numbers typed elsewhere without one, pass the country: `handle($phone, 'NG')` and `new PhoneNumber('NG')`.
