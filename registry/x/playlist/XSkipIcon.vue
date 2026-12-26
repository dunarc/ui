<script setup lang="ts">
import XIcon from '@/components/x/lib/XIcon.vue';

/** An arrow going round, with how many seconds it skips written inside. */
defineProps<{ seconds: number; back?: boolean }>();
</script>

<template>
    <span class="relative inline-flex size-5.5" aria-hidden="true">
        <XIcon :name="back ? 'skipBack' : 'skipForward'" class="size-full" />
        <span class="absolute inset-0 flex items-center justify-center pt-px text-[0.4375rem] leading-none font-bold tabular-nums">{{ seconds }}</span>
    </span>
</template>
