<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { diffWords } from './diff';

const props = defineProps<{ before: string; after: string; class?: HTMLAttributes['class'] }>();

const pieces = computed(() => diffWords(props.before, props.after));
</script>

<template>
    <p :class="cn('x-ai-diff leading-7 whitespace-pre-wrap wrap-break-word', props.class)">
        <template v-for="(piece, index) in pieces" :key="index">
            <del v-if="piece.type === 'removed'" class="rounded-sm bg-destructive-ink/10 text-destructive-ink decoration-destructive-ink/60"><span class="sr-only">Removed: </span>{{ piece.text }}</del>
            <ins v-else-if="piece.type === 'added'" class="rounded-sm bg-success-ink/10 text-success-ink no-underline"><span class="sr-only">Added: </span>{{ piece.text }}</ins>
            <template v-else>{{ piece.text }}</template>
        </template>
    </p>
</template>
