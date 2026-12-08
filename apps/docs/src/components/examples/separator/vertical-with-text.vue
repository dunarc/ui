<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XSeparator } from '@/components/x/separator';
</script>

<template>
    <div class="flex h-40 w-full max-w-sm items-center gap-6">
        <XButton class="flex-1" severity="secondary">Sign in</XButton>
        <XSeparator orientation="vertical" label="or" />
        <XButton class="flex-1">Sign up</XButton>
    </div>
</template>
