<script setup lang="ts">
import { ChevronDown, Plus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
</script>

<template>
    <div class="flex flex-wrap items-center justify-center gap-3">
        <XButton>
            <template #leading><Plus class="size-4" :stroke-width="1.5" /></template>
            New invoice
        </XButton>
        <XButton scheme="outline" severity="secondary">
            Export
            <template #trailing><ChevronDown class="size-4" :stroke-width="1.5" /></template>
        </XButton>
    </div>
</template>
