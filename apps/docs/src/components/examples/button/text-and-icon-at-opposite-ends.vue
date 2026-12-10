<script setup lang="ts">
import { ChevronDown } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
</script>

<template>
    <div class="w-full max-w-xs">
        <XButton block severity="secondary">
            <span class="min-w-0 flex-1 truncate text-left">Choose a customer</span>
            <template #trailing><ChevronDown class="size-4" :stroke-width="1.5" /></template>
        </XButton>
    </div>
</template>
