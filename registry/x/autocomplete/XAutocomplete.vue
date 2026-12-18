<script setup lang="ts">
import {
    AutocompleteAnchor,
    AutocompleteContent,
    AutocompleteGroup,
    AutocompleteInput,
    AutocompleteItem,
    AutocompleteLabel,
    AutocompletePortal,
    AutocompleteRoot,
    AutocompleteViewport,
} from 'reka-ui';
import { computed, nextTick, onMounted, ref, useId, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { searchOptions, type XOption } from '@/components/x/combobox';
import { XField } from '@/components/x/field';
import { bareInputClass, focusClass, groupClass, menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { completionFor, highlightParts, toOptions } from './suggest';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

/** The text, or with `multiple`, every value added so far. */
const model = defineModel<string | string[]>({ default: '' });
/** What is being typed. With `multiple`, watch it to load suggestions from a server. */
const query = defineModel<string>('query', { default: '' });

const props = withDefaults(
    defineProps<{
        /** Strings, or options with a label, description and group. Picking one puts its label in the field. */
        options?: (string | XOption)[];
        /** Collects several values as chips. Enter or a comma adds what was typed. */
        multiple?: boolean;
        /** Filters the options by what is typed. Turn it off when the server already did. */
        filter?: boolean;
        /** Suggestions are on their way. */
        loading?: boolean;
        /** Shows the suggestions as soon as the field gets focus, such as recent searches. */
        openOnFocus?: boolean;
        /** Finishes the word in grey inside the field, without a list. Tab or the right arrow accepts it. */
        inline?: boolean;
        /** With `multiple`, marks a chip in red when this returns false, such as an address that is not an email. */
        check?: (value: string) => boolean;
        /** Adds a last row that offers to create what was typed, and emits `create`. */
        creatable?: boolean;
        createLabel?: (text: string) => string;
        placeholder?: string;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Adds hidden inputs for native forms. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { options: () => [], filter: true, createLabel: (text: string) => `Add “${text}”` },
);

const emit = defineEmits<{
    /** A suggestion was picked. Use it to keep the option's value, such as an id. */
    select: [option: XOption];
    /** The create row was picked. */
    create: [text: string];
}>();

defineSlots<{
    'label-aside'?: () => unknown;
    /** An icon before the text. */
    leading?: () => unknown;
    /** The inside of a row. `parts` marks the letters that match. */
    option?: (props: { option: XOption; parts: { text: string; match: boolean }[] }) => unknown;
}>();

const input = useTemplateRef<{ $el: HTMLInputElement }>('input');
const plain = useTemplateRef<HTMLInputElement>('plain');
const open = ref(false);
const uid = useId();
const CREATE = `${uid}-create`;

const values = computed(() => (Array.isArray(model.value) ? model.value : []));
const wrong = computed(() => (props.check ? values.value.filter((value) => !props.check!(value)) : []));
/** The text in the field. In a single field it is the model itself. */
const text = computed({
    get: () => (props.multiple ? query.value : typeof model.value === 'string' ? model.value : ''),
    set: (next: string) => {
        if (props.multiple) {
            query.value = next;
        } else {
            model.value = next;
            query.value = next;
        }
    },
});

const all = computed(() => toOptions(props.options));
const shown = computed(() => {
    const available = props.multiple ? all.value.filter((option) => !values.value.includes(option.label)) : all.value;

    if (!props.filter) {
        return available;
    }

    // Nothing typed lists everything only when the list opens on focus.
    return text.value.trim() === '' ? (props.openOnFocus ? available : []) : searchOptions(available, text.value).filter((option) => option.label !== text.value);
});

const groups = computed(() => {
    const grouped = new Map<string, XOption[]>();

    for (const option of shown.value) {
        grouped.set(option.group ?? '', [...(grouped.get(option.group ?? '') ?? []), option]);
    }

    return [...grouped];
});

const canCreate = computed(() => {
    const typed = text.value.trim().toLowerCase();

    return props.creatable && typed !== '' && !all.value.some((option) => option.label.toLowerCase() === typed);
});

const hasContent = computed(() => props.loading || shown.value.length > 0 || canCreate.value);
const completion = computed(() => (props.inline ? completionFor(text.value, all.value) : ''));

function pick(event: CustomEvent<{ value?: unknown }>, option?: XOption): void {
    event.preventDefault();

    if (!option) {
        emit('create', text.value.trim());
        text.value = props.multiple ? '' : text.value.trim();
    } else if (props.multiple) {
        add(option.label);
        emit('select', option);
    } else {
        text.value = option.label;
        emit('select', option);
    }

    open.value = false;
}

function add(value: string): void {
    const clean = value.trim();

    if (clean && !values.value.includes(clean)) {
        model.value = [...values.value, clean];
    }

    query.value = '';
}

function remove(value: string): void {
    model.value = values.value.filter((current) => current !== value);
    nextTick(() => input.value?.$el.focus());
}

/** Enter with nothing highlighted, or a comma, keeps what was typed. Backspace in an empty field removes the last chip. */
function onKeydown(event: KeyboardEvent): void {
    if (!props.multiple || event.isComposing) {
        return;
    }

    if ((event.key === 'Enter' && !event.defaultPrevented) || event.key === ',' || event.key === ';') {
        if (text.value.trim()) {
            event.preventDefault();
            add(text.value);
        }
    } else if (event.key === 'Backspace' && text.value === '' && values.value.length) {
        remove(values.value.at(-1)!);
    }
}

/** Pasted lists, such as a column of emails, become one chip each. */
function onPaste(event: ClipboardEvent): void {
    const pasted = event.clipboardData?.getData('text') ?? '';

    if (props.multiple && /[,;\n]/.test(pasted)) {
        event.preventDefault();
        pasted.split(/[,;\n]+/).forEach(add);
    }
}

function acceptCompletion(event: KeyboardEvent): void {
    const field = event.target as HTMLInputElement;
    const atEnd = field.selectionStart === field.value.length;

    if (completion.value && (event.key === 'Tab' || ((event.key === 'ArrowRight' || event.key === 'End') && atEnd))) {
        if (event.key === 'Tab') {
            event.preventDefault();
        }

        text.value += completion.value;
    }
}

function focus(): void {
    (props.inline ? plain.value : input.value?.$el)?.focus();
}

onMounted(() => {
    if (!props.multiple && typeof model.value === 'string') {
        query.value = model.value;
    }
});

defineExpose({ focus });

const rowClass =
    'flex min-h-10 cursor-pointer items-center gap-3 rounded-[calc(var(--radius)-0.25rem)] px-3 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted';
</script>

<template>
    <XField :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <template v-if="$slots['label-aside']" #label-aside><slot name="label-aside" /></template>
        <template #default="{ control }">
            <!-- Finishing the word needs no list: the rest of it is drawn in grey behind the text. -->
            <div v-if="inline" :class="cn('x-autocomplete', groupClass, 'items-center', props.class)">
                <span v-if="$slots.leading" class="flex shrink-0 items-center ps-control-x text-muted-foreground [&_svg]:size-control-icon"><slot name="leading" /></span>
                <span class="relative flex min-w-0 flex-1 self-stretch">
                    <span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center overflow-hidden px-control-x whitespace-pre">
                        <span class="invisible">{{ text }}</span><span class="text-muted-foreground">{{ completion }}</span>
                    </span>
                    <input
                        ref="plain"
                        v-bind="{ ...control, ...$attrs }"
                        v-model="text"
                        data-control
                        autocomplete="off"
                        :name="name"
                        :placeholder="placeholder"
                        :disabled="disabled"
                        :aria-describedby="[control['aria-describedby'], completion && `${uid}-completion`].filter(Boolean).join(' ') || undefined"
                        :class="cn(bareInputClass, 'relative h-control w-full')"
                        @keydown="acceptCompletion"
                    />
                </span>
                <span v-if="completion" class="me-2 inline-flex h-6 shrink-0 items-center rounded-sm border border-border px-1.5 text-xs text-muted-foreground" aria-hidden="true">Tab</span>
                <span :id="`${uid}-completion`" class="sr-only">{{ completion ? `${text}${completion}, press Tab to accept` : '' }}</span>
            </div>

            <AutocompleteRoot v-else v-model="text" v-model:open="open" ignore-filter :open-on-focus="openOnFocus" :disabled="disabled">
                <AutocompleteAnchor :class="cn('x-autocomplete', groupClass, multiple && 'flex-wrap gap-1.5 py-1.5 ps-2', props.class)">
                    <span v-if="$slots.leading" class="flex shrink-0 items-center ps-control-x text-muted-foreground [&_svg]:size-control-icon"><slot name="leading" /></span>
                    <span
                        v-for="value in values"
                        :key="value"
                        :class="
                            cn(
                                'inline-flex h-8 max-w-full items-center rounded-pill border border-border ps-3 text-sm',
                                wrong.includes(value) && 'border-destructive text-destructive-ink',
                            )
                        "
                    >
                        <span class="truncate">{{ value }}</span>
                        <span v-if="wrong.includes(value)" class="sr-only">, not valid</span>
                        <button
                            v-if="!disabled"
                            type="button"
                            :aria-label="`Remove ${value}`"
                            :class="cn('inline-flex size-8 shrink-0 items-center justify-center rounded-pill text-muted-foreground hover:text-foreground', focusClass, 'focus-visible:-outline-offset-4')"
                            @click="remove(value)"
                        >
                            <XIcon name="close" class="size-3.5" />
                        </button>
                    </span>
                    <AutocompleteInput
                        ref="input"
                        v-bind="{ ...control, ...$attrs }"
                        data-control
                        :placeholder="multiple && values.length ? undefined : placeholder"
                        :disabled="disabled"
                        :class="cn(bareInputClass, 'h-control', multiple ? 'h-8 w-24 px-1.5' : 'w-full')"
                        @keydown="onKeydown"
                        @paste="onPaste"
                        :aria-invalid="control['aria-invalid'] ?? (wrong.length ? true : undefined)"
                        @blur="multiple && text.trim() && add(text)"
                    />
                    <span v-if="loading" class="me-control-x flex shrink-0 items-center text-muted-foreground" role="status">
                        <span class="sr-only">Loading suggestions</span>
                        <span class="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent motion-reduce:animate-none" aria-hidden="true" />
                    </span>
                </AutocompleteAnchor>

                <AutocompletePortal>
                    <AutocompleteContent
                        v-if="hasContent"
                        position="popper"
                        :side-offset="4"
                        :collision-padding="8"
                        :class="cn(menuClass, 'max-h-[min(20rem,var(--reka-combobox-content-available-height))] w-(--reka-combobox-trigger-width) max-w-[calc(100vw-1rem)] min-w-48 overflow-hidden')"
                        @open-auto-focus.prevent
                    >
                        <AutocompleteViewport class="max-h-[inherit] overflow-y-auto overscroll-contain p-1">
                            <div v-if="loading && !shown.length" class="flex flex-col gap-4 px-3 py-2.5" aria-hidden="true">
                                <span v-for="width in ['w-3/4', 'w-1/2', 'w-2/3']" :key="width" :class="cn('h-3 animate-pulse rounded-sm bg-foreground/10 motion-reduce:animate-none', width)" />
                            </div>
                            <AutocompleteGroup v-for="[group, groupOptions] in groups" :key="group">
                                <AutocompleteLabel v-if="group" class="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{{ group }}</AutocompleteLabel>
                                <AutocompleteItem
                                    v-for="option in groupOptions"
                                    :key="option.value"
                                    :value="option.label"
                                    :text-value="option.label"
                                    :disabled="option.disabled"
                                    :class="rowClass"
                                    @select="pick($event, option)"
                                >
                                    <slot name="option" :option="option" :parts="highlightParts(option.label, text)">
                                        <span class="min-w-0 flex-1 truncate">
                                            <span v-for="(part, index) in highlightParts(option.label, text)" :key="index" :class="part.match && 'font-semibold'">{{ part.text }}</span>
                                        </span>
                                        <span v-if="option.description" class="shrink-0 truncate text-xs text-muted-foreground">{{ option.description }}</span>
                                    </slot>
                                </AutocompleteItem>
                            </AutocompleteGroup>
                            <template v-if="canCreate">
                                <div v-if="shown.length" class="-mx-1 my-1 h-px bg-border" />
                                <AutocompleteItem :value="CREATE" :text-value="createLabel(text.trim())" :class="cn(rowClass, 'font-medium')" @select="pick($event)">
                                    <XIcon name="plus" class="size-4 shrink-0" />
                                    <span class="truncate">{{ createLabel(text.trim()) }}</span>
                                </AutocompleteItem>
                            </template>
                        </AutocompleteViewport>
                    </AutocompleteContent>
                </AutocompletePortal>
            </AutocompleteRoot>

            <template v-if="name && !inline">
                <input v-for="value in multiple ? values : [text]" :key="value" type="hidden" :name="multiple ? `${name}[]` : name" :value="value" />
            </template>
        </template>
    </XField>
</template>
