<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XSeparator } from '@/components/x/separator';
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XButton block>Continue with email</XButton>
        <XSeparator label="or" />
        <XButton block severity="secondary">Continue with Google</XButton>
        <div class="flex justify-center gap-3 text-sm text-muted-foreground">
            Terms<XSeparator orientation="vertical" />Privacy<XSeparator orientation="vertical" />Help
        </div>
    </div>
</template>
