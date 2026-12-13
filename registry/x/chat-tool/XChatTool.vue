<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import { computed } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { XCode } from '@/components/x/code-block';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { toolNameOf, toolTitle } from './tool';
import type { XChatToolPart, XChatToolState } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = defineProps<{
    /** A tool part from a message. The props below can be used instead. */
    part?: XChatToolPart;
    /** Defaults to the tool's name in plain words: searchInvoices becomes "Search invoices". */
    title?: string;
    icon?: Component;
    state?: XChatToolState;
    input?: unknown;
    output?: unknown;
    error?: string;
    class?: HTMLAttributes['class'];
}>();

const open = defineModel<boolean>('open', { default: false });

const state = computed(() => props.state ?? props.part?.state ?? 'input-available');
const input = computed(() => props.input ?? props.part?.input);
const output = computed(() => props.output ?? props.part?.output);
const error = computed(() => props.error ?? props.part?.errorText);
const title = computed(() => props.title ?? (props.part ? toolTitle(toolNameOf(props.part)) : 'Tool'));

const status = computed(() => {
    switch (state.value) {
        case 'output-available':
            return { label: 'Done', class: 'text-success-ink' };
        case 'output-error':
            return { label: 'Failed', class: 'text-destructive-ink' };
        case 'output-denied':
            return { label: 'Not allowed', class: 'text-muted-foreground' };
        case 'approval-requested':
            return { label: 'Waiting for you', class: 'text-warning-ink' };
        case 'approval-responded':
            return props.part?.approval?.approved === false ? { label: 'Not allowed', class: 'text-muted-foreground' } : { label: 'Running', class: 'text-info-ink', busy: true };
        default:
            return { label: 'Running', class: 'text-info-ink', busy: true };
    }
});

const show = (value: unknown) => (typeof value === 'string' ? value : JSON.stringify(value, null, 2));
const hasDetails = computed(() => input.value !== undefined || output.value !== undefined || Boolean(error.value));
</script>

<template>
    <CollapsibleRoot v-model:open="open" :disabled="!hasDetails" :class="cn('x-chat-tool flex flex-col overflow-hidden rounded-xl border border-border', props.class)">
        <CollapsibleTrigger :class="cn('group flex min-h-11 w-full items-center gap-2.5 rounded-[inherit] px-3.5 text-start text-sm transition-colors enabled:hover:bg-muted/50', focusClass, 'focus-visible:-outline-offset-2')">
            <XIcon tone :icon="icon ?? xIcons.tool" class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span class="min-w-0 flex-1 truncate font-medium">{{ title }}</span>
            <span :class="['flex shrink-0 items-center gap-1.5', status.class]">
                <XIcon name="loading" v-if="status.busy" class="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />{{ status.label }}
            </span>
            <XIcon name="chevronRight" v-if="hasDetails" class="size-4 shrink-0 text-muted-foreground transition-transform duration-(--x-motion-duration) ease-motion group-data-[state=open]:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse data-[state=open]:animate-expand motion-reduce:animate-none">
            <div class="flex flex-col gap-3 border-t border-border p-3.5 text-sm">
                <div v-if="input !== undefined" class="flex flex-col gap-1.5">
                    <span class="text-xs font-medium text-muted-foreground">Input</span>
                    <XCode :code="show(input)" lang="json" :line-numbers="false" />
                </div>
                <div v-if="output !== undefined" class="flex flex-col gap-1.5">
                    <span class="text-xs font-medium text-muted-foreground">Result</span>
                    <XCode :code="show(output)" :lang="typeof output === 'string' ? undefined : 'json'" :line-numbers="false" />
                </div>
                <p v-if="error" class="text-destructive-ink">{{ error }}</p>
            </div>
        </CollapsibleContent>
    </CollapsibleRoot>
</template>
