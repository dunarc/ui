<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XDrawer } from '@/components/x/drawer';
import { cn } from '@/components/x/lib/utils';
import { chatHistoryLabels } from './labels';
import type { XChatHistoryAction, XChatHistoryItem, XChatHistoryLabels } from './types';
import XChatHistoryList from './XChatHistoryList.vue';

type Id = XChatHistoryItem['id'];

const props = withDefaults(
    defineProps<{
        chats: XChatHistoryItem[];
        /** What the menu of a chat offers. */
        actions?: XChatHistoryAction[];
        /** The search field. */
        search?: boolean;
        /** Your server does the searching, so every chat you pass is shown. Follow `v-model:query`. */
        remote?: boolean;
        /** The button for a new chat. */
        create?: boolean;
        /** Slides in from the side below 1024 pixels, in place of standing beside the chat. */
        drawer?: boolean;
        /** How long a deleted chat can be brought back, in milliseconds. 0 deletes at once. */
        undo?: number;
        /** Chats are on their way. Shows grey lines under the ones there are. */
        loading?: boolean;
        /** There are older chats. `@more` comes when someone scrolls to the end. */
        hasMore?: boolean;
        /** The chats did not load. A text takes the place of the usual words. */
        error?: boolean | string;
        labels?: Partial<XChatHistoryLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        search: true,
        create: true,
        drawer: true,
        undo: 6000,
        ...xConfig.components.chatHistory,
        actions: () => xConfig.components.chatHistory?.actions ?? ['rename', 'pin', 'share', 'delete'],
        labels: undefined,
    },
);

/** The id of the chat that is open. */
const current = defineModel<Id | null>({ default: null });
/** What is typed in the search field. */
const query = defineModel<string>('query', { default: '' });
/** The drawer on small screens. */
const open = defineModel<boolean>('open', { default: false });

const emit = defineEmits<{
    create: [];
    rename: [id: Id, title: string];
    pin: [id: Id, pinned: boolean];
    share: [id: Id];
    /** The time to bring it back has passed, so it can be deleted for good. */
    delete: [id: Id];
    more: [];
    /** Try again was pressed after the chats did not load. */
    retry: [];
}>();

defineSlots<{
    /** Above the button for a new chat, such as your logo. */
    header?: () => unknown;
    /** At the bottom, such as the account menu. */
    footer?: () => unknown;
    /** More rows in the menu of a chat, made with XDropdownMenuItem. */
    menu?: (props: { chat: XChatHistoryItem }) => unknown;
}>();

const words = computed(() => ({ ...chatHistoryLabels, ...xConfig.components.chatHistory?.labels, ...props.labels }));

// A deleted chat leaves the list at once, and is only really deleted when the time to bring it back has passed.
const gone = ref<Id>();
/** Deleted for good, and hidden until the list you pass no longer has them. */
const finished = ref<Id[]>([]);
const listed = computed(() => props.chats.filter((chat) => chat.id !== gone.value && !finished.value.includes(chat.id)));
let timer: ReturnType<typeof setTimeout> | undefined;

function finish(): void {
    clearTimeout(timer);

    if (gone.value !== undefined) {
        finished.value = [...finished.value, gone.value];
        emit('delete', gone.value);
        gone.value = undefined;
    }
}

function wait(): void {
    clearTimeout(timer);
    timer = setTimeout(finish, props.undo);
}

function remove(id: Id): void {
    finish();
    gone.value = id;

    if (props.undo > 0) {
        wait();
    } else {
        finish();
    }
}

function bringBack(): void {
    clearTimeout(timer);
    gone.value = undefined;
}

onBeforeUnmount(finish);

/** One list beside the chat, and the same one in the drawer. */
const list = computed(() => ({
    chats: listed.value,
    actions: props.actions,
    search: props.search,
    remote: props.remote,
    create: props.create,
    loading: props.loading,
    hasMore: props.hasMore,
    error: props.error,
    words: words.value,
    deleted: gone.value !== undefined,
}));
const on = {
    create: () => ((open.value = false), emit('create')),
    select: (id: Id) => ((current.value = id), (open.value = false)),
    rename: (id: Id, title: string) => emit('rename', id, title),
    pin: (id: Id, pinned: boolean) => emit('pin', id, pinned),
    share: (id: Id) => emit('share', id),
    delete: remove,
    undo: bringBack,
    hold: () => clearTimeout(timer),
    release: () => gone.value !== undefined && wait(),
    more: () => emit('more'),
    retry: () => emit('retry'),
};
</script>

<template>
    <aside :aria-label="words.title" :class="cn('x-chat-history h-full min-h-0 w-72 shrink-0 flex-col bg-card text-card-foreground', drawer ? 'hidden lg:flex' : 'flex', props.class)">
        <XChatHistoryList v-model:query="query" :current="current" v-bind="list" v-on="on">
            <template v-if="$slots.header" #header><slot name="header" /></template>
            <template v-if="$slots.menu" #menu="{ chat }"><slot name="menu" :chat="chat" /></template>
            <template v-if="$slots.footer" #footer><slot name="footer" /></template>
        </XChatHistoryList>
    </aside>
    <XDrawer v-if="drawer" v-model:open="open" bare side="left" size="sm" :title="words.title">
        <XChatHistoryList v-model:query="query" :current="current" v-bind="list" v-on="on">
            <template v-if="$slots.header" #header><slot name="header" /></template>
            <template v-if="$slots.menu" #menu="{ chat }"><slot name="menu" :chat="chat" /></template>
            <template v-if="$slots.footer" #footer><slot name="footer" /></template>
        </XChatHistoryList>
    </XDrawer>
</template>
