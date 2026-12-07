<script setup lang="ts">
import { XLoader, xLoaderVariants } from '@/components/x/loaders';
</script>

<template>
    <ul class="grid grid-cols-3 gap-x-14 gap-y-10 text-sm text-muted-foreground">
        <li v-for="variant in xLoaderVariants" :key="variant" class="flex flex-col items-center gap-4">
            <XLoader :variant="variant" size="lg" class="text-foreground" />{{ variant }}
        </li>
    </ul>
</template>
