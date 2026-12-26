<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XMentionText } from '@/components/x/comment-box';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { tintClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { activityClockTime, activityDay, activityFullTime, activityTime, toDate } from './time';
import type { XActivity } from './types';

const props = withDefaults(
    defineProps<{
        /** Newest first, or oldest first: they show in the order given. */
        items: XActivity[];
        /** Names the list for screen readers. */
        label?: string;
        /** Shown when there is nothing yet. */
        emptyText?: string;
        /** A heading for each day, such as Today or Dec 5. Times under an earlier day show the time of day. */
        groupByDay?: boolean;
        /** Follows the name of the person reading, on items marked `you`. */
        youText?: string;
        /** `timeline` joins the pictures with a line. `compact` suits phones: no line, files in one row, and each item's context beside its time. `list` suits a card on a dashboard: larger pictures, a line between rows, and no comment text or files. */
        variant?: 'timeline' | 'compact' | 'list';
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Activity', emptyText: 'No activity yet', groupByDay: false, youText: '(you)', variant: 'timeline', ...xConfig.components.activityFeed },
);

defineSlots<{
    /** Buttons under a comment, such as Edit and Delete. */
    actions?: (props: { item: XActivity }) => unknown;
    /** In place of a comment's bubble, such as a comment box while it is edited. Render nothing to keep the bubble. */
    comment?: (props: { item: XActivity }) => unknown;
    /** Shown in place of the empty text. */
    empty?: () => unknown;
}>();

// Times such as "12 min ago" move on once a minute. There are none until the feed is in the browser: the server has its
// own clock and time zone, so its "Today" may not be the reader's.
const now = ref<Date>();
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
    now.value = new Date();
    timer = setInterval(() => (now.value = new Date()), 60_000);
});

onBeforeUnmount(() => clearInterval(timer));

type Row = { day: string; item?: undefined; key: string } | { day?: undefined; item: XActivity; key: string | number; line: boolean; last: boolean };

/** The items, with a heading before each new day when grouped. The line between pictures stops at the end of a day. */
const rows = computed<Row[]>(() => {
    const out: Row[] = [];
    let current = '';

    props.items.forEach((item, at) => {
        const day = props.groupByDay && now.value ? activityDay(item.at, now.value) : '';

        if (day !== current) {
            current = day;
            out.push({ day, key: `day:${day}:${at}` });
        }

        const next = props.items[at + 1];
        out.push({
            item,
            key: item.id,
            line: props.variant === 'timeline' && next !== undefined && (!props.groupByDay || !now.value || activityDay(next.at, now.value) === day),
            last: next === undefined,
        });
    });

    return out;
});

function timeOf(item: XActivity): string {
    if (!now.value) {
        return '';
    }

    return props.groupByDay ? activityClockTime(item.at, now.value) : activityTime(item.at, now.value);
}

/** The full date and time, in the reader's time zone. */
const titleOf = (item: XActivity) => (now.value ? activityFullTime(item.at) : undefined);

/** Every second part sits between two stars, and is bold. */
const actionParts = (item: XActivity) => (item.action ?? (item.comment ? 'commented' : '')).split('**').map((text, index) => ({ text, bold: index % 2 === 1 }));

/** The extension, as the files show it: `SVG`, `PDF`. */
const extensionOf = (name: string) => (name.includes('.') ? (name.split('.').pop() ?? '').slice(0, 4).toUpperCase() : 'FILE');

const list = computed(() => props.variant === 'list');
const compact = computed(() => props.variant === 'compact' || list.value);

function isoOf(value: XActivity['at']): string | undefined {
    const date = toDate(value);

    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
</script>

<template>
    <ol v-if="items.length" :aria-label="label" :class="cn('x-activity-feed flex min-w-0 flex-col', props.class)">
        <template v-for="row in rows" :key="row.key">
            <li v-if="row.day !== undefined" class="flex items-center gap-3 pb-3.5 [&:not(:first-child)]:pt-1">
                <span class="text-xs font-medium tracking-wider text-muted-foreground uppercase">{{ row.day }}</span>
                <span class="h-px flex-1 bg-border" aria-hidden="true" />
            </li>
            <li v-else-if="row.item" :class="cn('flex gap-3.5', compact && 'gap-3', list && 'items-center border-border py-3.5 not-last:border-b', row.item.highlight && '-mx-3 mb-1.5 rounded-xl bg-primary/8 px-3 pt-2.5', compact && row.item.highlight && 'pb-2.5')">
                <span :class="cn('flex w-6 shrink-0 flex-col items-center', list && 'w-9')">
                    <span v-if="row.item.icon" :class="cn('grid size-6 shrink-0 place-items-center rounded-full border', list && 'size-9', tintClass[row.item.tone ?? 'neutral'])">
                        <XIcon :icon="row.item.icon" :class="list ? 'size-4.5' : 'size-3.5'" />
                    </span>
                    <XAvatar v-else-if="row.item.actor" decorative :size="list ? 'sm' : 'xs'" :colorful="list || undefined" :class="list && 'size-9'" :name="row.item.actor.name" :src="row.item.actor.src" />
                    <span v-else class="grid size-6 shrink-0 place-items-center" aria-hidden="true"><span class="size-2 rounded-full bg-border-strong" /></span>
                    <span v-if="row.line" class="my-1 w-px flex-1 bg-border" aria-hidden="true" />
                </span>
                <div :class="cn('flex min-w-0 flex-1 flex-col items-start gap-2 pt-0.5', compact && 'gap-1.5', list && 'gap-0.5 pt-0', !list && !row.last && (compact ? 'pb-4' : 'pb-5'))">
                    <p class="text-sm leading-normal text-muted-foreground">
                        <span v-if="row.item.actor" class="font-medium text-foreground">{{ row.item.actor.name }}<span v-if="row.item.you" class="font-normal text-muted-foreground">{{ ` ${youText}` }}</span></span>{{ row.item.actor ? ' ' : ''
                        }}<template v-for="(part, at) in actionParts(row.item)" :key="at"><span v-if="part.bold" class="font-medium text-foreground">{{ part.text }}</span><template v-else>{{ part.text }}</template></template>{{ compact ? '' : ' '
                        }}<span v-if="row.item.badge && !compact" class="me-1 inline-flex h-5 items-center rounded-full bg-primary/12 px-2 align-[1px] text-xs font-medium text-primary-ink">{{ row.item.badge }}</span>{{ row.item.badge && !compact ? ' ' : '' }}<time v-if="!compact" :datetime="isoOf(row.item.at)" :title="titleOf(row.item)" class="ms-1 text-xs whitespace-nowrap tabular-nums">{{ timeOf(row.item) }}</time><span v-if="row.item.edited && !compact" class="text-xs"> · edited</span>
                    </p>
                    <template v-if="row.item.comment && !list">
                        <slot name="comment" :item="row.item">
                            <div :class="cn('max-w-full text-sm leading-relaxed text-foreground', compact ? 'line-clamp-3' : 'rounded-xl bg-muted px-3.5 py-2.5')">
                                <XMentionText :text="row.item.comment" />
                            </div>
                        </slot>
                    </template>
                    <p v-if="compact && !list && row.item.files?.length" class="flex max-w-full min-w-0 items-center gap-2 text-sm">
                        <a :href="row.item.files[0]!.href" :class="cn('flex min-w-0 items-center gap-2 rounded-lg border border-border px-2 py-1 transition-colors hover:bg-muted', focusClass)">
                            <span class="font-mono text-[0.625rem] font-bold tracking-wide text-muted-foreground" aria-hidden="true">{{ extensionOf(row.item.files[0]!.name) }}</span>
                            <span class="truncate font-medium">{{ row.item.files[0]!.name }}</span>
                        </a>
                        <span v-if="row.item.files.length > 1" class="shrink-0 text-xs text-muted-foreground tabular-nums">+{{ row.item.files.length - 1 }}<span class="sr-only"> more</span></span>
                    </p>
                    <ul v-else-if="!compact && row.item.files?.length" aria-label="Files" class="flex max-w-full flex-wrap gap-2">
                        <li v-for="file in row.item.files" :key="file.href" class="max-w-full min-w-0">
                            <a :href="file.href" :class="cn('flex max-w-full min-w-0 items-center gap-2.5 rounded-lg border border-border py-1.5 ps-1.5 pe-3 text-sm transition-colors hover:bg-muted', focusClass)">
                                <span class="grid h-7 min-w-8 shrink-0 place-items-center rounded-md bg-muted px-1 font-mono text-[0.625rem] font-bold tracking-wide text-muted-foreground" aria-hidden="true">{{ extensionOf(file.name) }}</span>
                                <span class="flex min-w-0 flex-col leading-tight">
                                    <span class="truncate font-medium">{{ file.name }}</span>
                                    <span v-if="file.size" class="text-xs text-muted-foreground tabular-nums">{{ file.size }}</span>
                                </span>
                            </a>
                        </li>
                    </ul>
                    <p v-if="compact" class="flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                        <template v-if="row.item.context">
                            <component :is="row.item.context.href ? 'a' : 'span'" :href="row.item.context.href" :class="cn('flex min-w-0 items-center gap-1.5 font-medium text-foreground', row.item.context.href && 'rounded-sm hover:underline', row.item.context.href && focusClass)">
                                <span v-if="row.item.context.color" class="size-2 shrink-0 rounded-[0.1875rem]" :style="{ background: row.item.context.color }" aria-hidden="true" />
                                <span class="truncate">{{ row.item.context.label }}</span>
                            </component>
                            <span aria-hidden="true">·</span>
                        </template>
                        <span v-if="row.item.badge" class="text-primary-ink">{{ row.item.badge }}</span>
                        <span v-if="row.item.badge" aria-hidden="true">·</span>
                        <time :datetime="isoOf(row.item.at)" :title="titleOf(row.item)" class="whitespace-nowrap tabular-nums">{{ timeOf(row.item) }}</time>
                        <span v-if="row.item.edited">· edited</span>
                    </p>
                    <div v-if="row.item.comment && !list && $slots.actions" class="-ms-2 -mt-1 flex flex-wrap items-center gap-1">
                        <slot name="actions" :item="row.item" />
                    </div>
                </div>
            </li>
        </template>
    </ol>
    <p v-else :class="cn('x-activity-feed py-6 text-center text-sm text-muted-foreground', props.class)">
        <slot name="empty">{{ emptyText }}</slot>
    </p>
</template>
