<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { mentionParts } from './mentions';

const props = defineProps<{
    /** A saved comment, with mentions as `@[Name](id)`. */
    text: string;
    class?: HTMLAttributes['class'];
}>();

const parts = computed(() => mentionParts(props.text));
</script>

<template>
    <span :class="cn('x-mention-text whitespace-pre-wrap [overflow-wrap:anywhere]', props.class)">
        <template v-for="(part, index) in parts" :key="index">
            <span v-if="part.mention" class="x-mention rounded-sm bg-primary-ink/10 font-medium text-primary-ink shadow-[0_0_0_2px_color-mix(in_oklab,var(--primary-ink)_10%,transparent)] box-decoration-clone" :data-mention="part.mention.id">{{ part.text }}</span>
            <template v-else>{{ part.text }}</template>
        </template>
    </span>
</template>
