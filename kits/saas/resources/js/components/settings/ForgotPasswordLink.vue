<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { logout } from '@/routes';
import { request } from '@/routes/password';

/* "Forgot it?" beside a password field. Resetting a password happens signed out, so this signs out first. */
function forgot(): void {
    router.post(
        logout().url,
        {},
        { onSuccess: () => router.visit(request().url) },
    );
}
</script>

<template>
    <button
        type="button"
        class="text-[0.8125rem] font-medium text-primary-ink hover:underline focus-visible:underline focus-visible:outline-none"
        title="Signs you out, then sends a link to reset it"
        @click="forgot"
    >
        Forgot it?
    </button>
</template>
