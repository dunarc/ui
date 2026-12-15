<script setup lang="ts">
import { XInlineCode } from '@/components/x/code-block';
import { XLink } from '@/components/x/link';
import type { GuidePart } from './types';

defineProps<{ parts: GuidePart[]; /** Code without its box, for tables. */ plain?: boolean }>();
</script>

<template>
    <template v-for="(part, index) in parts" :key="index">
        <code v-if="part.type === 'code' && plain" class="font-mono text-[0.8125rem] wrap-anywhere text-foreground"><template v-for="(piece, at) in part.text.split('_')" :key="at"><template v-if="at > 0">_<wbr /></template>{{ piece }}</template></code>
        <XInlineCode v-else-if="part.type === 'code'">{{ part.text }}</XInlineCode>
        <strong v-else-if="part.type === 'strong'" class="font-medium text-foreground">{{ part.text }}</strong>
        <XLink v-else-if="part.type === 'link'" underline :href="part.href" class="text-foreground">{{ part.text }}</XLink>
        <template v-else>{{ part.text }}</template>
    </template>
</template>
