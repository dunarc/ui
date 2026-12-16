<script setup lang="ts">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui';
import { computed, nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XChatAttachments } from '@/components/x/chat-attachments';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { XKbd } from '@/components/x/kbd';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { matchPeople, mentionQuery, readMentions, splitMentions, writeMentions, type XCommentSubmit, type XMentionPerson } from './mentions';

/** The comment, with each mention saved as `@[Name](id)`. */
const model = defineModel<string>({ default: '' });
const files = defineModel<File[]>('files', { default: () => [] });

const props = withDefaults(
    defineProps<{
        /** Who can be mentioned. Typing @ lists them. */
        people?: XMentionPerson[];
        /** The person writing, shown beside the box. */
        author?: { name: string; src?: string | null } | null;
        /** Names the box for screen readers. */
        label?: string;
        placeholder?: string;
        submitText?: string;
        /** Shows a Cancel button with this text, such as when editing a comment. */
        cancelText?: string;
        /** Shows the paperclip, and takes files that are dropped or pasted. */
        attach?: boolean;
        /** Files the paperclip offers, such as `image/*,.pdf`. */
        accept?: string;
        /** The comment is being saved. */
        busy?: boolean;
        disabled?: boolean;
        error?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { people: () => [], author: null, label: 'Comment', submitText: 'Comment', cancelText: '', attach: false, ...xConfig.components.commentBox },
);

const emit = defineEmits<{ submit: [comment: XCommentSubmit]; cancel: [] }>();

const id = useId();
const listId = `${id}-people`;
const field = useTemplateRef<HTMLTextAreaElement>('field');
const mirror = useTemplateRef<HTMLElement>('mirror');
const picker = useTemplateRef<HTMLInputElement>('picker');

const shownPlaceholder = computed(() => props.placeholder ?? (props.people.length ? 'Write a comment. Type @ to mention someone.' : 'Write a comment'));

// The box shows `@Name`, and the people picked from the list say which of those are mentions.
const text = ref('');
const chosen = ref<{ id: string | number; name: string }[]>([]);
let written: string | undefined;

watch(
    model,
    (markup) => {
        if (markup === written) {
            return;
        }

        const read = readMentions(markup ?? '');
        text.value = read.text;
        chosen.value = read.people;
        written = markup;
    },
    { immediate: true },
);

const parts = computed(() => splitMentions(text.value, chosen.value));

function write(): void {
    written = writeMentions(parts.value);
    model.value = written;
}

// The @ being typed, and the list of people for it.
const caret = ref(0);
const focused = ref(false);
const dismissed = ref<number | null>(null);
const active = ref(0);

const query = computed(() => {
    const found = props.people.length ? mentionQuery(text.value, caret.value) : null;

    if (!found) {
        return null;
    }

    // The caret just after a finished mention is not a new one.
    let offset = 0;

    for (const part of parts.value) {
        if (part.mention && offset === found.start) {
            return null;
        }

        offset += part.text.length;
    }

    return found;
});

const matches = computed(() => (query.value ? matchPeople(props.people, query.value.query) : []));

/** A space after a name that matches no one means the @ was not a mention. */
const open = computed(() => Boolean(query.value && focused.value && dismissed.value !== query.value.start && (matches.value.length || !query.value.query.includes(' '))));

watch(query, (found, before) => {
    if (!found) {
        dismissed.value = null;
    }

    if (found?.query !== before?.query || found?.start !== before?.start) {
        active.value = 0;
    }
});

/** The list sits under the @, wherever it is in the text. */
const caretAnchor = {
    getBoundingClientRect: () => mirror.value?.querySelector('[data-caret]')?.getBoundingClientRect() ?? field.value?.getBoundingClientRect() ?? new DOMRect(),
    get contextElement() {
        return field.value ?? undefined;
    },
};

/** The text behind the box, with mentions coloured, and a mark at the @ for the list to sit under. */
const shown = computed(() => {
    const start = open.value ? query.value!.start : -1;
    const pieces: { text: string; mention?: boolean; marker?: boolean }[] = [];
    let offset = 0;

    for (const part of parts.value) {
        const end = offset + part.text.length;

        if (!part.mention && start >= offset && start < end) {
            pieces.push({ text: part.text.slice(0, start - offset) }, { text: '', marker: true }, { text: part.text.slice(start - offset) });
        } else {
            pieces.push({ text: part.text, mention: Boolean(part.mention) });
        }

        offset = end;
    }

    return pieces;
});

function sync(): void {
    caret.value = field.value?.selectionEnd ?? 0;
}

/** Grows with the text, up to about twelve lines, then scrolls. */
function fit(): void {
    const element = field.value;

    if (element) {
        element.style.height = 'auto';
        element.style.height = `${Math.min(element.scrollHeight, 312)}px`;
        follow();
    }
}

function follow(): void {
    if (mirror.value && field.value) {
        mirror.value.scrollTop = field.value.scrollTop;
    }
}

watch(text, () => nextTick(fit));
onMounted(fit);

function onInput(): void {
    text.value = field.value?.value ?? '';
    sync();
    write();
}

/** Puts text in place of a range, in a way the browser can undo. */
function replace(value: string, from: number, to: number): void {
    const element = field.value;

    if (!element) {
        return;
    }

    element.focus();
    element.setSelectionRange(from, to);

    const typed = typeof document.execCommand === 'function' && document.execCommand('insertText', false, value);

    if (!typed) {
        element.setRangeText(value, from, to, 'end');
        element.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

function pick(person: XMentionPerson): void {
    const found = query.value;

    if (!found) {
        return;
    }

    chosen.value = [...chosen.value.filter((each) => each.name !== person.name), { id: person.id, name: person.name }];
    replace(`@${person.name} `, found.start, caret.value);
}

/** The @ button starts a mention at the caret. */
function startMention(): void {
    const element = field.value;

    if (!element || props.disabled) {
        return;
    }

    const at = element.selectionStart ?? text.value.length;
    const before = text.value[at - 1];

    dismissed.value = null;
    replace(before === undefined || /\s/.test(before) ? '@' : ' @', at, element.selectionEnd ?? at);
}

function onKeydown(event: KeyboardEvent): void {
    if (open.value && !event.isComposing) {
        const count = matches.value.length;

        if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && count) {
            event.preventDefault();
            active.value = (active.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;

            return;
        }

        if ((event.key === 'Enter' || event.key === 'Tab') && count && !event.shiftKey && !event.metaKey && !event.ctrlKey) {
            event.preventDefault();
            pick(matches.value[active.value]!);

            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            dismissed.value = query.value!.start;

            return;
        }
    }

    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        send();
    }
}

/** Presses in the box move the caret, so they leave the list to follow it. */
function keepInside(event: Event): void {
    const target = event.target as Node | null;

    if (target && field.value?.closest('.x-comment-box')?.contains(target)) {
        event.preventDefault();
    }
}

function onOpenChange(value: boolean): void {
    if (!value && query.value) {
        dismissed.value = query.value.start;
    }
}

const empty = computed(() => !text.value.trim() && !files.value.length);

function send(): void {
    if (props.busy || props.disabled || empty.value) {
        return;
    }

    // Ids come back as they were given, so numbers stay numbers.
    const ids = [...new Set(parts.value.flatMap((part) => (part.mention ? [String(part.mention.id)] : [])))];
    const mentions = ids.map((each) => props.people.find((person) => String(person.id) === each)?.id ?? each);

    emit('submit', { text: writeMentions(parts.value).trim(), mentions, files: [...files.value] });
}

// Files.
const dragging = ref(false);

function add(list: FileList | null | undefined): void {
    if (props.attach && list?.length) {
        files.value = [...files.value, ...Array.from(list)];
    }
}

function onPaste(event: ClipboardEvent): void {
    if (props.attach && event.clipboardData?.files.length) {
        event.preventDefault();
        add(event.clipboardData.files);
    }
}

function onDrop(event: DragEvent): void {
    dragging.value = false;
    add(event.dataTransfer?.files);
}

function remove(index: number): void {
    files.value = files.value.filter((_, at) => at !== index);
    field.value?.focus();
}

const modifier = ref('Ctrl');

onMounted(() => {
    modifier.value = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl';
});

const status = computed(() => {
    if (!open.value) {
        return '';
    }

    const count = matches.value.length;

    return count ? `${count === 1 ? '1 person' : `${count} people`}. Press the arrow keys to choose, then Enter.` : 'No one found.';
});

const textClass = 'px-3.5 pt-3 pb-1.5 text-base leading-6 [scrollbar-gutter:stable] md:text-sm';

defineExpose({ focus: () => field.value?.focus() });
</script>

<template>
    <div :class="cn('x-comment-box @container/comment flex w-full min-w-0 items-start gap-3 @max-sm/comment:gap-0', props.class)">
        <XAvatar v-if="author" decorative size="sm" :name="author.name" :src="author.src" class="mt-1 @max-sm/comment:hidden" />
        <XField v-slot="{ control }" :error="error" class="min-w-0 flex-1">
            <div
                :class="
                    cn(
                        '@container flex flex-col rounded-xl border border-field-border bg-field text-foreground transition-colors hover:border-border-strong has-[textarea:focus-visible]:border-ring',
                        error && 'border-destructive hover:border-destructive',
                        dragging && 'border-ring bg-muted/40',
                        disabled && 'opacity-60',
                    )
                "
                @dragover.prevent="attach && !disabled && (dragging = true)"
                @dragleave="dragging = false"
                @drop.prevent="!disabled && onDrop($event)"
            >
                <PopoverRoot :open="open" @update:open="onOpenChange">
                    <PopoverAnchor :reference="caretAnchor" class="relative">
                        <div ref="mirror" aria-hidden="true" :class="cn('pointer-events-none absolute inset-0 overflow-hidden break-words whitespace-pre-wrap', textClass)">
                            <template v-for="(piece, index) in shown" :key="index">
                                <span v-if="piece.marker" data-caret />
                                <span v-else-if="piece.mention" class="x-mention rounded-sm bg-primary-ink/10 text-primary-ink shadow-[0_0_0_2px_color-mix(in_oklab,var(--primary-ink)_10%,transparent)] box-decoration-clone">{{ piece.text }}</span>
                                <template v-else>{{ piece.text }}</template>
                            </template>{{ '\u200b' }}
                        </div>
                        <textarea
                            v-bind="control"
                            ref="field"
                            :value="text"
                            rows="2"
                            :aria-label="label"
                            :placeholder="shownPlaceholder"
                            :disabled="disabled"
                            aria-autocomplete="list"
                            :aria-controls="open ? listId : undefined"
                            :aria-activedescendant="open && matches.length ? `${listId}-${active}` : undefined"
                            :class="cn('relative block w-full resize-none bg-transparent text-transparent caret-foreground outline-none selection:bg-primary/25 placeholder:text-muted-foreground disabled:cursor-not-allowed', textClass)"
                            @input="onInput"
                            @keydown="onKeydown"
                            @keyup="sync"
                            @click="sync"
                            @select="sync"
                            @scroll="follow"
                            @focus="focused = true; sync()"
                            @blur="focused = false"
                            @paste="onPaste"
                        />
                    </PopoverAnchor>
                    <PopoverPortal>
                        <PopoverContent
                            side="bottom"
                            align="start"
                            :side-offset="6"
                            :collision-padding="8"
                            aria-label="Mention someone"
                            :class="cn('x-mention-menu', menuClass, 'w-64 max-w-[calc(100vw-1rem)]')"
                            @open-auto-focus.prevent
                            @close-auto-focus.prevent
                            @interact-outside="keepInside"
                        >
                            <ul v-if="matches.length" :id="listId" role="listbox" aria-label="People" class="relative isolate max-h-72 overflow-y-auto overscroll-contain p-1">
                                <XHighlight selector="[data-highlighted]" />
                                <li
                                    v-for="(person, index) in matches"
                                    :id="`${listId}-${index}`"
                                    :key="person.id"
                                    role="option"
                                    :aria-selected="index === active"
                                    :data-highlighted="index === active ? '' : undefined"
                                    class="relative z-1 flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[calc(var(--radius)-0.25rem)] px-2.5 py-1.5 text-sm select-none data-highlighted:bg-muted [[data-highlight]_&]:data-highlighted:bg-transparent"
                                    @pointerdown.prevent
                                    @pointermove="active = index"
                                    @click="pick(person)"
                                >
                                    <XAvatar decorative size="xs" :name="person.name" :src="person.src" />
                                    <span class="min-w-0 flex-1">
                                        <span class="block truncate">{{ person.name }}</span>
                                        <span v-if="person.description" class="block truncate text-xs text-muted-foreground">{{ person.description }}</span>
                                    </span>
                                </li>
                            </ul>
                            <p v-else class="px-3 py-2.5 text-sm text-muted-foreground">No one found</p>
                        </PopoverContent>
                    </PopoverPortal>
                </PopoverRoot>
                <XChatAttachments v-if="attach" :files="files" removable class="px-3 pt-1" @remove="remove" />
                <div class="flex min-w-0 items-center gap-1 px-2 pt-1 pb-2">
                    <template v-if="attach">
                        <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Attach a file" :disabled="disabled" @click="picker?.click()">
                            <XIcon name="attachFile" class="size-4" />
                        </XButton>
                        <input ref="picker" type="file" multiple :accept="accept" class="hidden" tabindex="-1" aria-hidden="true" @change="add(($event.target as HTMLInputElement).files); ($event.target as HTMLInputElement).value = ''" />
                    </template>
                    <XButton v-if="people.length" icon size="sm" severity="neutral" scheme="ghost" aria-label="Mention someone" :disabled="disabled" @pointerdown.prevent @click="startMention">
                        <XIcon name="mention" class="size-4" />
                    </XButton>
                    <span class="flex-1" />
                    <XKbd class="me-1.5 @max-sm:hidden">{{ modifier }}↵</XKbd>
                    <XButton v-if="cancelText" size="sm" severity="neutral" scheme="ghost" :disabled="busy" @click="emit('cancel')">{{ cancelText }}</XButton>
                    <XButton size="sm" :loading="busy" :disabled="disabled || empty" @click="send">{{ submitText }}</XButton>
                </div>
            </div>
        </XField>
        <span role="status" class="sr-only">{{ status }}</span>
    </div>
</template>
