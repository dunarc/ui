<script setup lang="ts">
import { ArrowLeft } from '@dunarc/icons';
import { XLink } from '@/components/x/link';
import { login } from '@/routes';
import { useAuthAlign } from './context';

const center = useAuthAlign() === 'center';
</script>

<template>
    <XLink
        :href="login().url"
        :class="[
            'inline-flex h-10 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
            center ? 'self-center' : 'self-start',
        ]"
    >
        <ArrowLeft class="size-4" aria-hidden="true" />
        Back to sign in
    </XLink>
</template>
