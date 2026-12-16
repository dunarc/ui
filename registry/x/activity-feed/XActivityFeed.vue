<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XMentionText } from '@/components/x/comment-box';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { tintClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { activityFullTime, activityTime, toDate } from './time';
import type { XActivity } from './types';

const props = withDefaults(
    defineProps<{
        /** Newest first, or oldest first: they show in the order given. */
        items: XActivity[];
        /** Names the list for screen readers. */
        label?: string;
        /** Shown when there is nothing yet. */
        emptyText?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Activity', emptyText: 'No activity yet', ...xConfig.components.activityFeed },
);

defineSlots<{
    /** Buttons under a comment, such as Edit and Delete. */
    actions?: (props: { item: XActivity }) => unknown;
    /** Shown in place of the empty text. */
    empty?: () => unknown;
}>();

// Times such as "12 min ago" move on once a minute.
const now = ref(new Date());
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
    now.value = new Date();
    timer = setInterval(() => (now.value = new Date()), 60_000);
});

onBeforeUnmount(() => clearInterval(timer));

/** Every second part sits between two stars, and is bold. */
const actionParts = (item: XActivity) => (item.action ?? (item.comment ? 'commented' : '')).split('**').map((text, index) => ({ text, bold: index % 2 === 1 }));

function isoOf(value: XActivity['at']): string | undefined {
    const date = toDate(value);

    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
</script>

<template>
    <ol v-if="items.length" :aria-label="label" :class="cn('x-activity-feed flex min-w-0 flex-col', props.class)">
        <li v-for="(item, index) in items" :key="item.id" class="flex gap-3.5">
            <span class="flex w-6 shrink-0 flex-col items-center">
                <span v-if="item.icon" :class="cn('grid size-6 shrink-0 place-items-center rounded-full border', tintClass[item.tone ?? 'neutral'])">
                    <XIcon :icon="item.icon" class="size-3.5" />
                </span>
                <XAvatar v-else-if="item.actor" decorative size="xs" :name="item.actor.name" :src="item.actor.src" />
                <span v-else class="grid size-6 shrink-0 place-items-center" aria-hidden="true"><span class="size-2 rounded-full bg-border-strong" /></span>
                <span v-if="index < items.length - 1" class="my-1 w-px flex-1 bg-border" aria-hidden="true" />
            </span>
            <div :class="cn('flex min-w-0 flex-1 flex-col items-start gap-2 pt-0.5', index < items.length - 1 && 'pb-5')">
                <p class="text-sm leading-normal text-muted-foreground">
                    <span v-if="item.actor" class="font-medium text-foreground">{{ item.actor.name }}</span>{{ item.actor ? ' ' : ''
                    }}<template v-for="(part, at) in actionParts(item)" :key="at"><span v-if="part.bold" class="font-medium text-foreground">{{ part.text }}</span><template v-else>{{ part.text }}</template></template>{{ ' '
                    }}<time :datetime="isoOf(item.at)" :title="activityFullTime(item.at)" class="ms-1 text-xs whitespace-nowrap tabular-nums">{{ activityTime(item.at, now) }}</time><span v-if="item.edited" class="text-xs"> · edited</span>
                </p>
                <div v-if="item.comment" class="max-w-full rounded-xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
                    <XMentionText :text="item.comment" />
                </div>
                <ul v-if="item.files?.length" aria-label="Files" class="flex max-w-full flex-wrap gap-2">
                    <li v-for="file in item.files" :key="file.href" class="max-w-full min-w-0">
                        <a :href="file.href" :class="cn('flex max-w-full min-w-0 items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-sm transition-colors hover:bg-muted', focusClass)">
                            <XIcon name="file" class="size-4 shrink-0 text-muted-foreground" />
                            <span class="truncate font-medium">{{ file.name }}</span>
                            <span v-if="file.size" class="shrink-0 text-xs text-muted-foreground tabular-nums">{{ file.size }}</span>
                        </a>
                    </li>
                </ul>
                <div v-if="item.comment && $slots.actions" class="-ms-2 -mt-1 flex flex-wrap items-center gap-1">
                    <slot name="actions" :item="item" />
                </div>
            </div>
        </li>
    </ol>
    <p v-else :class="cn('x-activity-feed py-6 text-center text-sm text-muted-foreground', props.class)">
        <slot name="empty">{{ emptyText }}</slot>
    </p>
</template>
