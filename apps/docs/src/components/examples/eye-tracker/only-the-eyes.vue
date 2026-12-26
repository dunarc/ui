<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XEyeTracker } from '@/components/x/eye-tracker';
</script>

<template>
    <XButton size="lg" shape="pill">
        <XEyeTracker shape="none" class="w-10" />
        Say hello
    </XButton>
</template>
