<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XInput } from '@/components/x/input';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';
import { XLink } from '@/components/x/link';
import { XSkeleton } from '@/components/x/skeleton';
import { excerptOf, groupChats, markFound } from './groups';
import type { XChatHistoryAction, XChatHistoryItem, XChatHistoryLabels } from './types';

type Id = XChatHistoryItem['id'];

const props = defineProps<{
    chats: XChatHistoryItem[];
    current: Id | null;
    actions: XChatHistoryAction[];
    search?: boolean;
    remote?: boolean;
    create?: boolean;
    loading?: boolean;
    hasMore?: boolean;
    error?: boolean | string;
    /** A chat was just deleted and can still be brought back. */
    deleted?: boolean;
    words: XChatHistoryLabels;
}>();

const query = defineModel<string>('query', { default: '' });

const emit = defineEmits<{
    create: [];
    select: [id: Id];
    rename: [id: Id, title: string];
    pin: [id: Id, pinned: boolean];
    share: [id: Id];
    delete: [id: Id];
    undo: [];
    /** Someone is at the Undo button, so its time stands still. */
    hold: [];
    release: [];
    more: [];
    retry: [];
}>();

defineSlots<{ header?: () => unknown; menu?: (props: { chat: XChatHistoryItem }) => unknown; footer?: () => unknown }>();

const id = useId();
const root = useTemplateRef<HTMLElement>('root');

// "Today" is the reader's own day, which the server does not know, so the titles come in the browser. They are looked at again each minute.
const now = ref<Date>();
let clock: ReturnType<typeof setInterval> | undefined;

const wanted = computed(() => query.value.trim().toLowerCase());
const found = computed(() => (props.remote || !wanted.value ? props.chats : props.chats.filter((chat) => `${chat.title}\n${chat.text ?? ''}`.toLowerCase().includes(wanted.value))));
const groups = computed(() => groupChats(found.value, props.words, now.value));
const isEmpty = computed(() => !found.value.length && !props.loading && !props.error);

// What was chosen in a chat's menu waits until the menu has closed. Most of it moves or replaces the row the menu belongs to,
// and the menu gives the focus back to its button first.
let chosen: (() => void) | undefined;

function onMenu(isOpen: boolean): void {
    if (!isOpen && chosen) {
        setTimeout(chosen);
        chosen = undefined;
    }
}

// Renaming happens in place of the row.
const renaming = ref<Id>();
const name = ref('');

async function startRenaming(chat: XChatHistoryItem): Promise<void> {
    renaming.value = chat.id;
    name.value = chat.title;
    await nextTick();

    const field = root.value?.querySelector<HTMLInputElement>('[data-rename] input');

    field?.focus();
    field?.select();
}

async function stopRenaming(chat: XChatHistoryItem, save: boolean, keepFocus = false): Promise<void> {
    if (renaming.value !== chat.id) {
        return;
    }

    const title = name.value.trim();

    renaming.value = undefined;

    if (save && title && title !== chat.title) {
        emit('rename', chat.id, title);
    }

    if (keepFocus) {
        await nextTick();
        root.value?.querySelector<HTMLElement>(`[data-chat="${CSS.escape(String(chat.id))}"]`)?.focus();
    }
}

/** While someone composes a letter, Enter and Escape belong to their keyboard. */
function onNameKey(event: KeyboardEvent, chat: XChatHistoryItem): void {
    if (!event.isComposing && (event.key === 'Enter' || event.key === 'Escape')) {
        event.preventDefault();
        event.stopPropagation();
        stopRenaming(chat, event.key === 'Enter', true);
    }
}

// Older chats are asked for a little before the end comes into view.
const scroller = useTemplateRef<HTMLElement>('scroller');
const end = useTemplateRef<HTMLElement>('end');
let looking: IntersectionObserver | undefined;

onMounted(() => {
    now.value = new Date();
    clock = setInterval(() => (now.value = new Date()), 60_000);

    // Watched again after each load, as the end may still be in view.
    watch(
        [end, () => props.loading, () => props.chats.length],
        () => {
            looking?.disconnect();

            if (end.value && !props.loading && !props.error) {
                looking = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && emit('more'), { root: scroller.value, rootMargin: '0px 0px 160px' });
                looking.observe(end.value);
            }
        },
        { immediate: true, flush: 'post' },
    );
});

onBeforeUnmount(() => {
    clearInterval(clock);
    looking?.disconnect();
});
</script>

<template>
    <div ref="root" class="flex min-h-0 flex-1 flex-col">
        <div v-if="$slots.header || create || search" class="flex flex-col gap-2 px-3 pt-3.5 pb-2.5">
            <slot name="header" />
            <XButton v-if="create" block @click="emit('create')"><template #leading><XIcon name="newChat" class="size-4" /></template>{{ words.create }}</XButton>
            <XInput v-if="search" v-model="query" clearable :aria-label="words.search" :placeholder="words.search"><template #leading><XIcon name="search" class="size-4" /></template></XInput>
        </div>

        <nav ref="scroller" :aria-label="words.title" :aria-busy="loading || undefined" class="flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto overscroll-contain px-2 pt-1.5 pb-4">
            <div v-for="(group, index) in groups" :key="group.title || index" role="group" :aria-labelledby="group.title ? `${id}-${index}` : undefined">
                <p v-if="group.title" :id="`${id}-${index}`" class="px-2.5 pb-1 text-xs font-medium text-muted-foreground">{{ group.title }}</p>
                <ul>
                    <li v-for="chat in group.chats" :key="chat.id" class="group relative">
                        <div v-if="renaming === chat.id" data-rename @keydown="onNameKey($event, chat)" @focusout="stopRenaming(chat, true)">
                            <XInput v-model="name" size="sm" :aria-label="words.name" />
                        </div>
                        <template v-else>
                            <component
                                :is="chat.href ? XLink : 'button'"
                                v-bind="chat.href ? { href: chat.href } : { type: 'button' }"
                                :data-chat="chat.id"
                                :aria-current="chat.id === current ? 'page' : undefined"
                                :class="
                                    cn(
                                        'flex min-h-9.5 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-start text-sm transition-colors group-hover:bg-muted group-has-[[data-state=open]]:bg-muted',
                                        focusClass,
                                        'focus-visible:-outline-offset-2',
                                        chat.id === current && 'bg-muted font-medium',
                                        (actions.length || $slots.menu) && 'group-hover:pe-10 group-has-[[data-options]:focus-visible]:pe-10 group-has-[[data-state=open]]:pe-10 pointer-coarse:pe-10',
                                    )
                                "
                                @click="emit('select', chat.id)"
                            >
                                <span class="flex min-w-0 flex-1 flex-col">
                                    <span class="truncate"><component :is="piece.found ? 'mark' : 'span'" v-for="(piece, part) in markFound(chat.title, query)" :key="part" :class="piece.found && 'rounded-[3px] bg-warning/40 text-inherit'">{{ piece.text }}</component></span>
                                    <span v-if="wanted && chat.text && excerptOf(chat.text, query)" class="truncate text-xs font-normal text-muted-foreground"><component :is="piece.found ? 'mark' : 'span'" v-for="(piece, part) in markFound(excerptOf(chat.text, query), query)" :key="part" :class="piece.found && 'rounded-[3px] bg-warning/40 text-foreground'">{{ piece.text }}</component></span>
                                </span>
                                <span v-if="chat.busy" class="shrink-0 text-muted-foreground"><XIcon name="loading" class="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" /><span class="sr-only">{{ words.busy }}</span></span>
                                <span v-else-if="chat.unread && chat.id !== current" class="size-2 shrink-0 rounded-pill bg-info-ink"><span class="sr-only">{{ words.unread }}</span></span>
                            </component>
                            <XDropdownMenu v-if="actions.length || $slots.menu" class="min-w-46" @update:open="onMenu">
                                <template #trigger>
                                    <XButton data-options icon size="xs" severity="neutral" scheme="ghost" :aria-label="words.options.replace('{title}', chat.title)" class="absolute end-1 top-1 opacity-0 group-hover:opacity-100 hover:bg-foreground/8 focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100"><XIcon name="moreHorizontal" class="size-4" /></XButton>
                                </template>
                                <XDropdownMenuItem v-if="actions.includes('rename')" :icon="xIcons.rename" @select="chosen = () => startRenaming(chat)">{{ words.rename }}</XDropdownMenuItem>
                                <XDropdownMenuItem v-if="actions.includes('pin')" :icon="chat.pinned ? xIcons.unpin : xIcons.pin" @select="chosen = () => emit('pin', chat.id, !chat.pinned)">{{ chat.pinned ? words.unpin : words.pin }}</XDropdownMenuItem>
                                <XDropdownMenuItem v-if="actions.includes('share')" :icon="xIcons.share" @select="chosen = () => emit('share', chat.id)">{{ words.share }}</XDropdownMenuItem>
                                <slot name="menu" :chat="chat" />
                                <XDropdownMenuItem v-if="actions.includes('delete')" danger :icon="xIcons.delete" @select="chosen = () => emit('delete', chat.id)">{{ words.delete }}</XDropdownMenuItem>
                            </XDropdownMenu>
                        </template>
                    </li>
                </ul>
            </div>

            <div v-if="loading" class="flex flex-col gap-4.5 px-2.5 py-2">
                <span role="status" class="sr-only">{{ words.loading }}</span>
                <XSkeleton v-for="width in found.length ? ['w-3/4', 'w-1/2', 'w-2/3'] : ['w-3/4', 'w-1/2', 'w-2/3', 'w-4/5', 'w-3/5', 'w-1/2', 'w-3/4']" :key="width" :class="['h-3', width]" />
            </div>
            <div v-else-if="error" role="alert" class="flex flex-col items-center gap-3 px-4 py-6 text-center text-sm">
                <p>{{ typeof error === 'string' ? error : words.failed }}</p>
                <XButton size="sm" severity="neutral" scheme="outline" @click="emit('retry')">{{ words.retry }}</XButton>
            </div>
            <p v-else-if="isEmpty && wanted" role="status" class="px-2.5 py-5 text-center text-sm wrap-break-word text-muted-foreground">{{ words.noResults.replace('{search}', () => query.trim()) }}</p>
            <div v-else-if="isEmpty" class="flex flex-col gap-1 px-4 py-8 text-center">
                <p class="text-[0.9375rem] font-medium">{{ words.emptyTitle }}</p>
                <p class="text-sm text-muted-foreground">{{ words.emptyText }}</p>
            </div>
            <span v-if="hasMore" ref="end" aria-hidden="true" class="h-px shrink-0" />
        </nav>

        <div role="status">
            <div v-if="deleted" class="px-3 pb-3" @pointerenter="emit('hold')" @pointerleave="emit('release')" @focusin="emit('hold')" @focusout="emit('release')">
                <div class="flex items-center gap-2.5 rounded-xl bg-foreground py-2 ps-3.5 pe-2 text-sm text-background">
                    <span class="flex-1">{{ words.deleted }}</span>
                    <button type="button" :class="cn('h-7.5 rounded-lg px-2.5 font-semibold hover:bg-background/15', focusClass, 'focus-visible:-outline-offset-2 focus-visible:outline-background')" @click="emit('undo')">{{ words.undo }}</button>
                </div>
            </div>
        </div>
        <div v-if="$slots.footer" class="shrink-0 border-t border-border p-3"><slot name="footer" /></div>
    </div>
</template>
