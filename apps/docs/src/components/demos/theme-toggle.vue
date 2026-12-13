<script setup lang="ts">
import { XThemeToggle } from '@/components/x/theme-toggle';
</script>

<template>
    <div class="flex items-center gap-6">
        <XThemeToggle />
        <XThemeToggle variant="button" reveal="slide" />
    </div>
</template>
