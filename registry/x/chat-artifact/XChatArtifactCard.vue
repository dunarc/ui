<script setup lang="ts">
import { computed } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';
import { XShimmerText } from '@/components/x/shimmer-text';
import { chatArtifactLabels } from './labels';
import type { XArtifact, XChatArtifactLabels } from './types';

const props = withDefaults(
    defineProps<{
        artifact: XArtifact;
        /** The version this card stands for, counted from 1. The newest without it. */
        version?: number;
        /** This version is open in the panel. */
        active?: boolean;
        /** This version is still being written. */
        streaming?: boolean;
        icon?: Component;
        labels?: Partial<XChatArtifactLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    { version: undefined, labels: undefined },
);

defineEmits<{ open: [] }>();

const words = computed(() => ({ ...chatArtifactLabels, ...xConfig.components.chatArtifact?.labels, ...props.labels }));
const place = computed(() => props.version ?? props.artifact.versions.length);
const count = computed(() => (props.artifact.versions[place.value - 1] ?? '').trimEnd().split('\n').length);
const icon = computed(() => (props.streaming ? xIcons.loading : (props.icon ?? (props.artifact.kind === 'markdown' ? xIcons.fileText : xIcons.code))));
</script>

<template>
    <button
        type="button"
        :aria-pressed="active"
        :class="cn('x-chat-artifact-card flex w-full items-center gap-3.5 rounded-xl border bg-card px-3.5 py-3 text-start text-[0.9375rem] text-card-foreground transition-colors hover:bg-muted', active ? 'border-foreground' : 'border-border', focusClass, props.class)"
        @click="$emit('open')"
    >
        <span class="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted"><XIcon :icon="icon" :class="cn('size-5', streaming && 'animate-spin motion-reduce:animate-none')" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-1 flex-col">
            <XShimmerText v-if="streaming" class="truncate font-medium">{{ words.making.replace('{title}', artifact.title) }}</XShimmerText>
            <span v-else class="truncate font-medium">{{ artifact.title }}</span>
            <span class="text-[0.8125rem] text-muted-foreground tabular-nums">{{ streaming ? (count === 1 ? words.line : words.lines.replace('{count}', String(count))) : words.version.replace('{version}', String(place)) }}</span>
        </span>
        <span v-if="active" class="text-[0.8125rem] text-muted-foreground">{{ words.open }}</span>
    </button>
</template>
