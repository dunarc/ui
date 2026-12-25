<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { redirect } from '@/routes/social';
import ProviderIcon from './ProviderIcon.vue';

/* Sign in or sign up with a provider. The list matches app/Enums/SocialProvider.php. */
const providers = [
    { value: 'google', label: 'Google' },
    { value: 'github', label: 'GitHub' },
];
</script>

<template>
    <div class="flex flex-col gap-6">
        <div class="grid grid-cols-2 gap-2.5">
            <!-- A full page visit, because the provider's sign-in page is on another site. -->
            <XButton
                v-for="provider in providers"
                :key="provider.value"
                as-child
                severity="secondary"
                scheme="outline"
            >
                <a :href="redirect(provider.value).url">
                    <ProviderIcon :provider="provider.value" class="size-4.5" />
                    {{ provider.label }}
                </a>
            </XButton>
        </div>
        <div
            class="flex items-center gap-3.5 text-[0.8125rem] text-muted-foreground"
        >
            <span class="h-px flex-1 bg-border" />
            or with email
            <span class="h-px flex-1 bg-border" />
        </div>
    </div>
</template>
