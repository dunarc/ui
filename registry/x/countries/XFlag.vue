<script setup lang="ts">
import { computed, onMounted } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { flagSource, loadFlags } from './flags';

const props = defineProps<{
    /** Two-letter country code. */
    code: string;
    class?: HTMLAttributes['class'];
}>();

const source = computed(() => flagSource(props.code));

onMounted(loadFlags);
</script>

<template>
    <span :class="cn('x-flag inline-block h-4 w-6 shrink-0 overflow-hidden rounded-[0.1875rem] bg-muted', props.class)" aria-hidden="true">
        <img v-if="source" :src="source" alt="" class="size-full object-cover" />
    </span>
</template>
