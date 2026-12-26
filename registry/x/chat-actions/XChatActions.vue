<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatVersions } from '@/components/x/chat-versions';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { xConfig } from '@/components/x/config';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';
import type { XChatRetry } from './types';

const props = withDefaults(
    defineProps<{
        /** Copied by the copy button. Leave it out to hide the button. */
        text?: string;
        /** Shows "Try again". */
        retry?: boolean;
        /** Other ways to try again, such as shorter. With them, "Try again" opens a menu. */
        retries?: XChatRetry[];
        /** Shows the thumbs. Their choice is the v-model:feedback. */
        rate?: boolean;
        /** How many versions of the answer there are. With two or more, arrows move between them. */
        versions?: number;
        /** Names the buttons for screen readers. */
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    {
        retry: true,
        rate: true,
        versions: 1,
        label: 'Answer actions',
        ...xConfig.components.chatActions,
        retries: () => xConfig.components.chatActions?.retries ?? [],
    },
);

const feedback = defineModel<'good' | 'bad' | null>('feedback', { default: null });
/** The version that shows, counted from 1. */
const version = defineModel<number>('version', { default: 1 });

defineEmits<{ /** Has the `value` of the way that was chosen, or nothing for a plain "Try again". */ retry: [how?: string] }>();

defineSlots<{ default?: () => unknown }>();

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy(event: MouseEvent): Promise<void> {
    if (await copyToClipboard(props.text ?? '', event.currentTarget as HTMLElement)) {
        copied.value = true;
        clearTimeout(timer);
        timer = setTimeout(() => (copied.value = false), 1600);
    }
}

const toggle = (value: 'good' | 'bad') => (feedback.value = feedback.value === value ? null : value);

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div role="group" :aria-label="label" :class="cn('x-chat-actions -ms-2 flex flex-wrap items-center text-muted-foreground', props.class)">
        <XButton v-if="text !== undefined" icon size="sm" severity="neutral" scheme="ghost" :aria-label="copied ? 'Copied' : 'Copy'" @click="copy">
            <XIcon :icon="copied ? xIcons.check : xIcons.copy" class="size-4" />
        </XButton>
        <XDropdownMenu v-if="retry && retries.length" side="top" align="start">
            <template #trigger>
                <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Try again" class="data-[state=open]:bg-muted data-[state=open]:text-foreground">
                    <XIcon name="refresh" class="size-4" />
                </XButton>
            </template>
            <XDropdownMenuItem :icon="xIcons.refresh" @select="$emit('retry')">Try again</XDropdownMenuItem>
            <XDropdownMenuItem v-for="way in retries" :key="way.value" :icon="way.icon" @select="$emit('retry', way.value)">{{ way.label }}</XDropdownMenuItem>
        </XDropdownMenu>
        <XButton v-else-if="retry" icon size="sm" severity="neutral" scheme="ghost" aria-label="Try again" @click="$emit('retry')">
            <XIcon name="refresh" class="size-4" />
        </XButton>
        <template v-if="rate">
            <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Good answer" :aria-pressed="feedback === 'good'" :class="feedback === 'good' && 'text-foreground'" @click="toggle('good')">
                <XIcon name="good" class="size-4" :fill="feedback === 'good' ? 'currentColor' : 'none'" />
            </XButton>
            <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Bad answer" :aria-pressed="feedback === 'bad'" :class="feedback === 'bad' && 'text-foreground'" @click="toggle('bad')">
                <XIcon name="bad" class="size-4" :fill="feedback === 'bad' ? 'currentColor' : 'none'" />
            </XButton>
        </template>
        <slot />
        <XChatVersions v-model="version" :total="versions" />
    </div>
</template>
