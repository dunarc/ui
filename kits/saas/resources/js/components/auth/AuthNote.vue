<script setup lang="ts">
import { useAuthAlign } from './context';

/* A short line under a sign-in form, such as "New here? Create an account". */
const center = useAuthAlign() === 'center';
</script>

<template>
    <p :class="['text-sm text-muted-foreground', center && 'text-center']">
        <slot />
    </p>
</template>
