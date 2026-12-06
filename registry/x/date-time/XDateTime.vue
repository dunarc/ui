<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { formatDateTime, type XDateTimeValue } from './format';

const props = withDefaults(
    defineProps<{
        /** From the backend, or an ISO string. */
        value: XDateTimeValue | string | null | undefined;
        scheme?: 'stack' | 'inline' | 'split' | 'date' | 'time';
        /** Shown when there is no date. */
        empty?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { scheme: 'inline', empty: '—' },
);

const moment = computed(() => (typeof props.value === 'string' ? formatDateTime(props.value) : props.value));
</script>

<template>
    <span v-if="!moment" :class="props.class">{{ empty }}</span>
    <time v-else :datetime="moment.iso" :title="moment.formatted" :class="cn('x-date-time whitespace-nowrap tabular-nums', scheme === 'stack' && 'inline-flex flex-col', props.class)">
        <template v-if="scheme === 'stack'">
            <span>{{ moment.date }}</span>
            <span v-if="moment.time" class="text-xs text-muted-foreground">{{ moment.time }}</span>
        </template>
        <template v-else-if="scheme === 'date' || !moment.time">{{ moment.date }}</template>
        <template v-else-if="scheme === 'time'">{{ moment.time }}</template>
        <template v-else>{{ moment.date }}{{ scheme === 'split' ? ' · ' : ' at ' }}{{ moment.time }}</template>
    </time>
</template>
