# XOtpInput

One-time code. Handles paste, backspace and the code offered by the phone.

```vue
<script setup lang="ts">
import { XOtpInput } from '@/components/x/otp-input';
</script>

<template>
    <XOtpInput v-model="code" label="Verification code" :error="errors.code" @complete="submit" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | String of digits |
| `length` | Number of boxes, default 6 |
| `@complete` | Every box is filled. Receives the code |
| `name` | Adds a hidden input for native forms |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |
