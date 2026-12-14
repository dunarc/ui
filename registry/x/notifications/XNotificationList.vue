<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { useXNotifications } from './state';
import { dayGroup } from './time';
import type { XNotification, XNotificationAction, XNotificationCategory, XNotificationListVariant } from './types';
import XNotificationItem from './XNotificationItem.vue';
import XNotificationSettings from './XNotificationSettings.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        /** Defaults to the shared list from `useXNotifications`. */
        notifications?: XNotification[];
        /** Detailed has tabs and day headings. Compact and minimal are one plain list. */
        variant?: XNotificationListVariant;
        title?: string;
        /** A tab for each, after All and Unread. Detailed only. */
        categories?: XNotificationCategory[];
        /** Adds a link to a page with every notification. */
        viewAllHref?: string;
        /** Shows the settings button. Minimal has none. */
        settings?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: xConfig.components.notifications?.list ?? 'detailed', title: 'Notifications', settings: true },
);

const emit = defineEmits<{
    select: [notification: XNotification];
    action: [action: XNotificationAction, notification: XNotification];
    /** Mark all as read was clicked. Save it on the server here. */
    readAll: [];
    /** The read button on a compact row was clicked. Receives the new state. */
    toggleRead: [notification: XNotification, read: boolean];
}>();

const store = useXNotifications();
const list = computed(() => props.notifications ?? store.items.value);
const unread = computed(() => list.value.filter((item) => !item.read).length);

const tab = ref('all');
const tabs = computed(() => [{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }, ...(props.categories ?? [])]);

const shown = computed(() =>
    list.value.filter((item) => (tab.value === 'all' ? true : tab.value === 'unread' ? !item.read : item.category === tab.value)),
);

/** Today, Yesterday and Earlier, in that order. Today needs no heading when it comes first. */
const groups = computed(() => {
    const byDay = new Map<string, XNotification[]>();

    for (const item of shown.value) {
        // Until the list is in the browser the day is not known, so everything sits under no heading.
        const day = now.value ? dayGroup(item.createdAt, now.value) : 'Today';

        byDay.set(day, [...(byDay.get(day) ?? []), item]);
    }

    return [...byDay].map(([day, items], index) => ({ day, items, heading: index > 0 || day !== 'Today' }));
});

const empty = computed(() =>
    tab.value === 'all'
        ? { title: "You're all caught up", description: 'New notifications will appear here.' }
        : tab.value === 'unread'
            ? { title: "You're all caught up", description: 'You have read every notification.' }
            : { title: 'Nothing here yet', description: `${tabs.value.find((item) => item.value === tab.value)?.label} will appear here.` },
);

// The times come from the visitor's clock, so they are worked out only in the browser: a page rendered on the server
// then matches, near midnight and in another time zone too. They move on while the list is open.
const now = ref<Date | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
    now.value = new Date();
    timer = setInterval(() => (now.value = new Date()), 60_000);
});
onBeforeUnmount(() => clearInterval(timer));

function select(notification: XNotification): void {
    store.markRead(notification.id);
    emit('select', notification);
}

function action(item: XNotificationAction, notification: XNotification): void {
    store.markRead(notification.id);
    emit('action', item, notification);
}

function toggleRead(notification: XNotification, read: boolean): void {
    if (read) {
        store.markRead(notification.id);
    } else {
        store.markUnread(notification.id);
    }

    emit('toggleRead', notification, read);
}

function readAll(): void {
    store.markAllRead();
    emit('readAll');
}

const view = ref<'list' | 'settings'>('list');
const titleId = useId();
const back = useTemplateRef<InstanceType<typeof XButton>>('back');
const gear = useTemplateRef<InstanceType<typeof XButton>>('gear');

/** Focus follows the swap, so keyboard users are not left on a button that has gone. */
async function show(next: 'list' | 'settings'): Promise<void> {
    view.value = next;
    await nextTick();
    ((next === 'settings' ? back.value : gear.value)?.$el as HTMLElement | undefined)?.focus();
}
</script>

<template>
    <div role="group" :aria-labelledby="titleId" :class="cn('x-notification-list flex min-h-0 flex-col text-sm', props.class)">
        <template v-if="view === 'settings'">
            <div class="flex items-center gap-1 px-2 pt-2 pb-1">
                <XButton ref="back" severity="neutral" scheme="ghost" size="sm" icon aria-label="Back to notifications" @click="show('list')">
                    <XIcon name="arrowLeft" class="size-4" />
                </XButton>
                <h2 :id="titleId" class="text-base font-semibold">Notification settings</h2>
            </div>
            <XNotificationSettings class="min-h-0 overflow-y-auto p-4" />
        </template>

        <template v-else-if="variant !== 'detailed'">
            <div :class="cn('flex shrink-0 items-center gap-2 px-4', variant === 'compact' ? 'border-b border-border py-2.5 pe-2' : 'pt-3 pb-1.5')">
                <h2 :id="titleId" class="flex-1 font-semibold">{{ title }}</h2>
                <template v-if="unread">
                    <XButton v-if="variant === 'compact'" severity="secondary" scheme="ghost" size="xs" @click="readAll"><XIcon name="check" class="size-3.5" />Mark all read</XButton>
                    <span v-else class="rounded-full bg-muted px-2 text-xs leading-5 font-medium">{{ unread }} new</span>
                </template>
            </div>

            <div class="min-h-0 flex-1 overflow-y-auto">
                <div v-if="!list.length" class="flex flex-col items-center gap-1 px-6 py-10 text-center">
                    <span class="mb-2 inline-flex size-12 items-center justify-center rounded-full bg-muted" aria-hidden="true"><XIcon tone name="bell" class="size-5" /></span>
                    <p class="font-semibold">You're all caught up</p>
                    <p class="text-muted-foreground">New notifications will appear here.</p>
                </div>
                <ul :class="variant === 'compact' ? 'divide-y divide-border' : 'pb-1'">
                    <li v-for="notification in list" :key="notification.id">
                        <XNotificationItem :notification="notification" :variant="variant" :now="now" @select="select" @action="action" @toggle-read="toggleRead" />
                    </li>
                </ul>
            </div>

            <div v-if="variant === 'compact'" class="flex shrink-0 items-center gap-2 border-t border-border bg-muted/40 p-2">
                <XButton severity="neutral" scheme="ghost" size="sm" icon :aria-label="store.settings.sound === 'off' ? 'Turn the sound on' : 'Turn the sound off'" @click="store.toggleSound()">
                    <XIcon name="bellOff" v-if="store.settings.sound === 'off'" class="size-4" />
                    <XIcon name="bellRing" v-else class="size-4" />
                </XButton>
                <span class="flex flex-1 justify-center">
                    <XLink v-if="viewAllHref" :href="viewAllHref" :class="cn('rounded-sm text-xs font-medium hover:underline', focusClass)">View all</XLink>
                </span>
                <XButton v-if="settings" ref="gear" severity="neutral" scheme="ghost" size="sm" icon aria-label="Notification settings" @click="show('settings')">
                    <XIcon name="settings" class="size-4" />
                </XButton>
            </div>
            <XLink
                v-else-if="viewAllHref"
                :href="viewAllHref"
                :class="cn('flex h-10 shrink-0 items-center justify-center border-t border-border font-medium transition-colors hover:bg-muted/50', focusClass, 'focus-visible:-outline-offset-2')"
            >
                View all
            </XLink>
        </template>

        <template v-else>
            <div class="flex items-center gap-1 ps-4 pe-2 pt-3 pb-2">
                <h2 :id="titleId" class="flex-1 text-base font-semibold">{{ title }}</h2>
                <XButton v-if="unread" severity="secondary" scheme="ghost" size="sm" @click="readAll">Mark all as read</XButton>
                <XButton v-if="settings" ref="gear" severity="neutral" scheme="ghost" size="sm" icon aria-label="Notification settings" @click="show('settings')">
                    <XIcon name="settings" class="size-4" />
                </XButton>
            </div>

            <TabsRoot v-model="tab" class="flex min-h-0 flex-1 flex-col">
                <TabsList aria-label="Show" class="flex shrink-0 gap-5 overflow-x-auto border-b border-border px-4 [scrollbar-width:none]">
                    <TabsTrigger
                        v-for="item in tabs"
                        :key="item.value"
                        :value="item.value"
                        :class="
                            cn(
                                '-mb-px inline-flex h-10 shrink-0 items-center gap-1.5 border-b-2 border-transparent font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground',
                                focusClass,
                                'focus-visible:-outline-offset-2',
                            )
                        "
                    >
                        {{ item.label }}
                        <span v-if="item.value === 'unread' && unread" class="rounded-full bg-muted px-1.5 text-xs leading-5 tabular-nums">{{ unread }}</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent v-for="item in tabs" :key="item.value" :value="item.value" :class="cn('min-h-0 flex-1 overflow-y-auto', focusClass, 'focus-visible:-outline-offset-2')">
                    <div v-if="!shown.length" class="flex flex-col items-center gap-1 px-6 py-12 text-center">
                        <span class="mb-2 inline-flex size-12 items-center justify-center rounded-full bg-muted" aria-hidden="true"><XIcon tone name="bell" class="size-5" /></span>
                        <p class="font-semibold">{{ empty.title }}</p>
                        <p class="text-muted-foreground">{{ empty.description }}</p>
                    </div>
                    <template v-for="group in groups" :key="group.day">
                        <h3 v-if="group.heading" class="bg-muted px-4 py-2 text-xs font-medium text-muted-foreground">{{ group.day }}</h3>
                        <ul class="divide-y divide-border">
                            <li v-for="notification in group.items" :key="notification.id">
                                <XNotificationItem :notification="notification" :now="now" @select="select" @action="action" />
                            </li>
                        </ul>
                    </template>
                </TabsContent>
            </TabsRoot>

            <XLink
                v-if="viewAllHref"
                :href="viewAllHref"
                :class="cn('flex h-12 shrink-0 items-center justify-center border-t border-border font-medium transition-colors hover:bg-muted/50', focusClass, 'focus-visible:-outline-offset-2')"
            >
                View all notifications
            </XLink>
        </template>
    </div>
</template>
