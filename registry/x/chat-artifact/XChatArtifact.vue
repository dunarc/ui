<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatResponse } from '@/components/x/chat-response';
import { XChatVersions } from '@/components/x/chat-versions';
import { XCode } from '@/components/x/code-block';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { xConfig } from '@/components/x/config';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuLabel } from '@/components/x/dropdown-menu';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';
import { XSelectButton } from '@/components/x/select-button';
import { XShimmerText } from '@/components/x/shimmer-text';
import { filenameOf, langOf, markNew } from './content';
import { chatArtifactLabels } from './labels';
import type { XArtifact, XArtifactAsk, XArtifactView, XChatArtifactLabels } from './types';
import XChatArtifactAsk from './XChatArtifactAsk.vue';
import XChatArtifactFrame from './XChatArtifactFrame.vue';

const props = withDefaults(
    defineProps<{
        /** Everything made in the chat. The title becomes a menu when there are several. */
        artifacts: XArtifact[];
        /** The newest version of the open one is still being written. */
        streaming?: boolean;
        /** Lets people pick words and ask for a change to them. */
        askable?: boolean;
        /** Shows "Use this one" on an older version. */
        restorable?: boolean;
        /** Shows "Ask to fix it" when a preview breaks. */
        fixable?: boolean;
        /** Marks the lines that are new since the version before. */
        changes?: boolean;
        download?: boolean;
        /** The button that fills the page. */
        expandable?: boolean;
        labels?: Partial<XChatArtifactLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    { restorable: true, fixable: true, changes: true, download: true, expandable: true, ...xConfig.components.chatArtifact, labels: undefined },
);

/** The id of the open one. The panel is closed without it. */
const open = defineModel<string | null>({ default: null });
/** The version that shows, counted from 1. Undefined follows the newest. */
const version = defineModel<number | undefined>('version');
const view = defineModel<XArtifactView>('view', { default: 'preview' });
/** Fills the page, over the chat. */
const wide = defineModel<boolean>('wide', { default: false });

const emit = defineEmits<{
    /** Someone picked words and asked for a change to them. */
    ask: [change: XArtifactAsk];
    /** Someone wants to go on from an older version. */
    restore: [id: string, version: number];
    /** The preview broke, and someone asked to have it repaired. */
    fix: [id: string, message: string];
}>();

const slots = defineSlots<{
    /** Draws the preview your own way, such as a table. */
    preview?: (props: { artifact: XArtifact; content: string; streaming: boolean }) => unknown;
    /** More buttons in the bar. */
    actions?: (props: { artifact: XArtifact; content: string }) => unknown;
}>();

const words = computed(() => ({ ...chatArtifactLabels, ...xConfig.components.chatArtifact?.labels, ...props.labels }));
const titleId = useId();

const artifact = computed(() => props.artifacts.find((item) => item.id === open.value));
const total = computed(() => artifact.value?.versions.length ?? 0);
const place = computed(() => Math.min(version.value ?? total.value, total.value));
const isNewest = computed(() => place.value === total.value);
const writing = computed(() => Boolean(props.streaming) && isNewest.value);
const content = computed(() => artifact.value?.versions[place.value - 1] ?? '');

function goTo(next: number): void {
    version.value = next === total.value ? undefined : next;
}

// How it is shown.
const isOwn = computed(() => artifact.value !== undefined && !['html', 'markdown', 'code'].includes(artifact.value.kind));
const isPage = computed(() => artifact.value?.kind === 'html');
const hasPreview = computed(() => artifact.value !== undefined && (artifact.value.kind !== 'code' || slots.preview !== undefined));
const hasCode = computed(() => artifact.value !== undefined && (isPage.value || artifact.value.kind === 'code' || (isOwn.value && Boolean(artifact.value.lang))));
/** A page can't be shown half written. Until it is done, the version before stays, and the very first one shows its code. */
const isFirstWriting = computed(() => isPage.value && writing.value && total.value === 1);
const shownView = computed<XArtifactView>({
    get: () => (!hasCode.value ? 'preview' : !hasPreview.value || isFirstWriting.value ? 'code' : view.value),
    set: (next) => (view.value = next),
});
const previewed = computed(() => (isPage.value && writing.value ? (artifact.value!.versions[total.value - 2] ?? '') : content.value));
const views = computed(() => [
    { value: 'preview', label: words.value.preview, disabled: isFirstWriting.value },
    { value: 'code', label: words.value.code },
]);
const marked = computed(() => {
    const before = artifact.value?.versions[place.value - 2];

    return props.changes && !writing.value && shownView.value === 'code' && before !== undefined ? markNew(before, content.value) : undefined;
});

// A page that broke while it loaded.
const broken = ref<{ message: string; line?: number }>();
const frameKey = computed(() => `${open.value} ${previewed.value}`);
watch(frameKey, () => (broken.value = undefined), { flush: 'sync' });

// Code that is being written stays at its last line, until someone scrolls up.
const scroller = useTemplateRef<HTMLElement>('scroller');
let isAtEnd = true;

function onScroll(): void {
    const element = scroller.value;

    isAtEnd = !element || element.scrollHeight - element.scrollTop - element.clientHeight < 40;
}

watch([open, place, shownView], async () => {
    isAtEnd = true;
    await nextTick();
    scroller.value?.scrollTo({ top: 0 });
});
watch(content, () => {
    if (writing.value && isAtEnd && scroller.value) {
        scroller.value.scrollTop = scroller.value.scrollHeight;
    }
}, { flush: 'post' });

/** Lets the arrow keys scroll what has nothing in it to focus. Pages and code can be focused themselves. */
const readable = computed(() => ({ role: 'group', tabindex: 0, 'aria-labelledby': titleId }));

// Copy and download.
const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy(event: MouseEvent): Promise<void> {
    if (await copyToClipboard(content.value, event.currentTarget as HTMLElement)) {
        copied.value = true;
        clearTimeout(timer);
        timer = setTimeout(() => (copied.value = false), 1600);
    }
}

function save(): void {
    const link = document.createElement('a');

    link.href = URL.createObjectURL(new Blob([content.value], { type: 'text/plain;charset=utf-8' }));
    link.download = filenameOf(artifact.value!);
    link.click();
    URL.revokeObjectURL(link.href);
}

// Beside the chat there is room for both. On a small screen, or when it fills the page, the panel covers the chat,
// so the chat behind it can't be reached until the panel is closed.
const root = useTemplateRef<HTMLElement>('root');
const covers = ref(false);
let sizes: ResizeObserver | undefined;
let opener: HTMLElement | null = null;
let held: HTMLElement[] = [];

function release(): void {
    held.forEach((element) => (element.inert = false));
    held = [];
}

function measure(): void {
    release();
    covers.value = root.value !== null && getComputedStyle(root.value).position === 'absolute';

    if (covers.value) {
        held = [...(root.value!.parentElement?.children ?? [])].filter((element): element is HTMLElement => element instanceof HTMLElement && element !== root.value && !element.inert);
        held.forEach((element) => (element.inert = true));
    }
}

watch(root, (element) => {
    sizes?.disconnect();

    if (!element) {
        release();
        opener?.focus();
        opener = null;

        return;
    }

    opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    sizes = new ResizeObserver(measure);
    sizes.observe(element.parentElement!);
    measure();

    if (covers.value) {
        element.focus({ preventScroll: true });
    }
}, { flush: 'post' });
watch(wide, measure, { flush: 'post' });

function close(): void {
    open.value = null;
    wide.value = false;
}

/** Escape goes one step back: out of the full page, then back to the chat on a phone. */
function onEscape(): void {
    if (wide.value) {
        wide.value = false;
    } else if (covers.value) {
        close();
    }
}

onBeforeUnmount(() => {
    clearTimeout(timer);
    sizes?.disconnect();
    release();
});
</script>

<!-- Its parent is "@container relative flex": from 42rem across the panel stands beside the chat, and below that it covers it. -->
<template>
    <section
        v-if="artifact"
        ref="root"
        tabindex="-1"
        :aria-labelledby="titleId"
        :class="cn('x-chat-artifact absolute inset-0 z-10 flex min-w-0 animate-slide-in flex-col bg-background text-foreground outline-none [--x-slide:1.5rem_0] motion-reduce:animate-none', !wide && '@2xl:static @2xl:w-3/5 @2xl:shrink-0 @2xl:border-s @2xl:border-border', props.class)"
        @keydown.esc="onEscape"
    >
        <div class="@container border-b border-border">
            <header class="flex min-h-15 flex-wrap items-center gap-x-1 gap-y-2 px-2 py-2.5">
                <XButton v-if="covers && !wide" icon size="sm" severity="neutral" scheme="ghost" :aria-label="words.back" @click="close"><XIcon name="arrowLeft" class="size-4.5 rtl:rotate-180" /></XButton>
                <div :class="cn('flex min-w-0 flex-1 items-center gap-1.5 @max-sm:basis-[calc(100%-3rem)]', (!covers || wide) && 'ps-3')">
                    <h2 :id="titleId" class="min-w-0 text-[0.9375rem] font-semibold">
                        <XDropdownMenu v-if="artifacts.length > 1" align="start">
                            <template #trigger>
                                <button type="button" :class="cn('-mx-2 flex h-9 max-w-full items-center gap-1 rounded-lg px-2 transition-colors hover:bg-muted data-[state=open]:bg-muted', focusClass)">
                                    <span class="truncate">{{ artifact.title }}</span>
                                    <XIcon name="chevronDown" class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                </button>
                            </template>
                            <XDropdownMenuLabel>{{ words.choose }}</XDropdownMenuLabel>
                            <XDropdownMenuItem v-for="item in artifacts" :key="item.id" :icon="item.kind === 'markdown' ? xIcons.fileText : xIcons.code" @select="((open = item.id), (version = undefined))">
                                <span class="flex items-center gap-3"><span class="flex-1 truncate">{{ item.title }}</span><XIcon v-if="item.id === artifact.id" name="check" class="size-4 shrink-0" /></span>
                            </XDropdownMenuItem>
                        </XDropdownMenu>
                        <span v-else class="block truncate">{{ artifact.title }}</span>
                    </h2>
                    <XShimmerText v-if="writing" class="shrink-0 text-[0.8125rem]">{{ words.writing }}</XShimmerText>
                    <XChatVersions v-if="!writing || total > 1" :model-value="place" :total="total" class="ms-1" @update:model-value="(next) => goTo(next!)" />
                </div>
                <div v-if="hasPreview && hasCode" class="order-last w-full @max-sm:order-none @max-sm:w-auto @max-sm:flex-1 @lg:order-none @lg:w-fit">
                    <XSelectButton v-model="shownView" size="sm" :options="views" :aria-label="words.view" class="w-full *:[button]:flex-1" />
                </div>
                <div class="flex items-center @lg:ms-1">
                    <slot name="actions" :artifact="artifact" :content="content" />
                    <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="copied ? words.copied : words.copy" @click="copy"><XIcon :icon="copied ? xIcons.check : xIcons.copy" class="size-4" /></XButton>
                    <XButton v-if="download" icon size="sm" severity="neutral" scheme="ghost" :aria-label="words.download" :disabled="writing" @click="save"><XIcon name="download" class="size-4" /></XButton>
                    <template v-if="!covers || wide">
                        <XButton v-if="expandable" icon size="sm" severity="neutral" scheme="ghost" :aria-label="wide ? words.shrink : words.expand" @click="wide = !wide"><XIcon :name="wide ? 'exitFullScreen' : 'fullScreen'" class="size-4" /></XButton>
                        <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="words.close" @click="close"><XIcon name="close" class="size-4" /></XButton>
                    </template>
                </div>
            </header>
        </div>

        <div v-if="!isNewest" class="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-border bg-card py-2 ps-5 pe-3 text-[0.8125rem]">
            <span class="flex-[1_1_12rem] text-muted-foreground">{{ words.older }}</span>
            <XButton size="xs" severity="neutral" scheme="ghost" @click="version = undefined">{{ words.newest }}</XButton>
            <XButton v-if="restorable" size="xs" severity="neutral" scheme="outline" @click="emit('restore', artifact.id, place)">{{ words.restore }}</XButton>
        </div>

        <div v-if="shownView === 'preview' && (isPage || isOwn || $slots.preview)" v-bind="isPage ? {} : readable" :class="cn('relative min-h-0 flex-1 overflow-auto bg-muted', focusClass, 'focus-visible:-outline-offset-2')">
            <slot name="preview" :artifact="artifact" :content="previewed" :streaming="writing">
                <XChatArtifactFrame v-if="isPage" :key="frameKey" :html="previewed" :title="artifact.title" class="block" @broken="(message, line) => (broken ??= { message, line })" />
            </slot>
            <div v-if="broken" role="alert" class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted p-6 text-center">
                <p class="font-medium">{{ words.broken }}</p>
                <p class="max-w-sm text-sm wrap-break-word text-muted-foreground">{{ broken.line ? words.brokenAt.replace('{message}', () => broken!.message).replace('{line}', String(broken.line)) : broken.message }}</p>
                <div class="flex flex-wrap justify-center gap-2">
                    <XButton v-if="fixable" size="sm" @click="emit('fix', artifact.id, broken.message)">{{ words.fix }}</XButton>
                    <XButton size="sm" severity="neutral" scheme="outline" @click="shownView = 'code'">{{ words.seeCode }}</XButton>
                </div>
            </div>
        </div>
        <div v-else ref="scroller" v-bind="shownView === 'code' ? {} : readable" :class="cn('min-h-0 flex-1 overflow-y-auto bg-card', focusClass, 'focus-visible:-outline-offset-2')" @scroll.passive="onScroll">
            <XChatArtifactAsk :key="`${open} ${place} ${shownView}`" :words="words" :disabled="!askable || writing" @ask="(text, selection) => emit('ask', { text, selection, id: artifact!.id, version: place })">
                <XChatResponse v-if="shownView === 'preview'" :text="content" class="mx-auto max-w-2xl px-6 py-7" />
                <XCode v-else plain :code="marked ?? content" :diff="marked !== undefined" :lang="langOf(artifact)" :filename="filenameOf(artifact)" />
            </XChatArtifactAsk>
        </div>
    </section>
</template>
