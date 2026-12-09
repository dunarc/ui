# XPassword

A password field for signing in, signing up and changing a password. For a new password it lists what is still missing, shows how strong it is, and can suggest one.

```vue
<script setup lang="ts">
import { XPassword } from '@/components/x/password';
</script>

<template>
    <XPassword v-model="form.password" :error="form.errors.password" />
    <XPassword v-model="form.password" label="New password" :rules="passwordRules" strength :error="form.errors.password" />
</template>
```

Without `rules`, `strength` or `generate`, it is a sign-in field, and browsers offer the saved password. With any of them, it is a new password, and password managers offer to create one.

## Requirements

Pass the rules your server checks, and the field ticks each one off as it is typed.

```html
<XPassword
    v-model="password"
    label="New password"
    :rules="{ min: 12, mixedCase: true, numbers: true, symbols: true }"
/>
```

The rules have the same names as Laravel's `Password` rule: `min`, `max`, `mixedCase`, `letters`, `numbers` and `symbols`. See [Laravel](#laravel) below to pass your app's own rules without writing them twice.

## Strength

`strength` adds a bar from weak to strong. It goes up with length, upper and lower case, numbers and symbols, and a password that breaks a rule is never better than fair.

```html
<XPassword v-model="password" label="New password" :rules="{ min: 8 }" strength />
```

The bar is a guide while typing. It cannot know about leaked passwords, so keep `uncompromised()` in your server rules.

## Password generator

`generate` adds a "Suggest a strong password" button. It fills in a random password like the ones password managers suggest, such as `kX7#mPq2-vLr9Tn4`. It is 16 characters, or your minimum when that is longer, with upper and lower case letters, numbers and symbols. Characters that look alike, such as 0 and O, are left out, so it can still be read off one screen and typed on another. People can copy it, try another, or type their own.

```html
<XPassword
    v-model="password"
    label="New password"
    :rules="{ min: 12 }"
    strength
    generate
/>
```

## Requirements in a popover

On a tight form, `requirements="popover"` shows the rules below the field only while it has focus and something is still missing.

```html
<form class="flex w-full max-w-sm flex-col gap-5" @submit.prevent>
    <XPassword
        v-model="password"
        label="New password"
        :rules="{ min: 12, mixedCase: true, numbers: true }"
        requirements="popover"
    />
    <XButton type="submit">Create account</XButton>
</form>
```

Screen readers still hear the full list when the field gets focus.

## Confirm password

On the field that repeats the password, pass the new password to `match`. It says when the two match, and only shows an error once the repeat is as long as the password.

```html
<div class="flex w-full max-w-sm flex-col gap-6">
    <XPassword v-model="password" label="New password" :rules="{ min: 8 }" />
    <XPassword v-model="repeat" label="Repeat password" :match="password" />
</div>
```

## Sign in

A sign-in field needs nothing but a model. Put a link to reset the password in `label-aside`.

```html
<XPassword v-model="password">
    <template #label-aside>
        <XLink href="/forgot-password" underline class="text-sm">Forgot password?</XLink>
    </template>
</XPassword>
```

The field warns when Caps Lock is on, which is the most common reason a correct password fails.

## Laravel

Adding this component to a Laravel project also adds `App\Support\PasswordRules`. It reads `Password::defaults()`, so the form lists exactly what your server checks. Set the defaults once in `AppServiceProvider`:

```php
use Illuminate\Validation\Rules\Password;

public function boot(): void
{
    Password::defaults(fn () => Password::min(12)->mixedCase()->numbers()->uncompromised());
}
```

Then pass them to the page and validate with the same rule:

```php
use App\Support\PasswordRules;

return Inertia::render('auth/Register', ['passwordRules' => PasswordRules::forForm()]);

$request->validate(['password' => ['required', 'confirmed', Password::defaults()]]);
```

```html
<XPassword v-model="form.password" label="New password" :rules="passwordRules" strength :error="form.errors.password" />
<XPassword v-model="form.password_confirmation" label="Repeat password" :match="form.password" />
```

The leaked password check runs on the server. Its message arrives in `error` like any other.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The password | `''` |
| `rules` | `{ min, max, mixedCase, letters, numbers, symbols }`, as in Laravel | |
| `requirements` | `list`, `popover` or `none` | `list` |
| `strength` | Shows the strength bar | `false` |
| `generate` | Adds the button that suggests a password | `false` |
| `match` | The new password, on the field that repeats it | |
| `label` | The label | `Password` |
| `hint`, `error`, `required`, `disabled`, `autofocus`, `id` | As on XInput | |
| `class` | Applied to the input | |

Slots: `label-aside`. Other attributes, such as `name`, go to the `<input>`. Call `focus()` through a template ref.

The helpers behind it are exported too: `passwordRequirements`, `passwordStrength` and `generatePassword`.

## Accessibility

The show and hide button can be reached with the keyboard, and says which it will do. The requirements and the strength are linked to the field, so screen readers read them when it gets focus, and say for each requirement whether it is done. Caps Lock is announced as well as shown.
