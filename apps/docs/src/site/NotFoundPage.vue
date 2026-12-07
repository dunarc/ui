<script setup lang="ts">
import { useHead } from '@unhead/vue';
import { XButton } from '@/components/x/button';

useHead({ title: 'Page not found · Dunarc UI', meta: [{ name: 'robots', content: 'noindex' }] });
</script>

<template>
    <div class="container-page flex flex-col items-center gap-6 py-40 text-center">
        <h1 class="text-5xl font-semibold tracking-tighter">Page not found</h1>
        <p class="max-w-md text-lg text-muted-foreground">There is nothing at this address.</p>
        <XButton as-child><RouterLink to="/">Go to the home page</RouterLink></XButton>
    </div>
</template>
