<script setup lang="ts">
import { XSkeleton } from '@/components/x/skeleton';
</script>

<template>
    <div class="flex w-full max-w-sm flex-col gap-5" aria-busy="true">
        <XSkeleton shape="block" class="h-32" />
        <div class="flex items-center gap-3">
            <XSkeleton shape="circle" />
            <div class="flex flex-1 flex-col gap-2.5"><XSkeleton /><XSkeleton class="w-2/3" /></div>
        </div>
    </div>
</template>
