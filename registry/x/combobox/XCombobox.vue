<script setup lang="ts">
import {
    ListboxContent,
    ListboxFilter,
    ListboxGroup,
    ListboxGroupLabel,
    ListboxItem,
    ListboxRoot,
    PopoverContent,
    PopoverPortal,
    PopoverRoot,
} from 'reka-ui';
import { computed, ref, useId, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { searchOptions } from './search';
import type { XOption, XOptionValue } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

const model = defineModel<XOptionValue | XOptionValue[] | null>({ default: null });
const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        options: XOption[];
        multiple?: boolean;
        /** Show a search box above the list. */
        filter?: boolean;
        /** Accessible name for the list. */
        listLabel?: string;
        searchPlaceholder?: string;
        emptyText?: string;
        /** Applied to the floating panel. */
        class?: HTMLAttributes['class'];
    }>(),
    { listLabel: 'Options', searchPlaceholder: 'Search…', emptyText: 'No results found.' },
);

defineSlots<{
    /** Wrap your button in Reka's PopoverTrigger with as-child, and bind `trigger` to it. */
    trigger?: (props: { trigger: typeof trigger.value; selected: XOption[]; open: boolean }) => unknown;
    option?: (props: { option: XOption; selected: boolean }) => unknown;
}>();

const listId = useId();
const listbox = ref<{ highlightItem: (value: XOptionValue, options?: { focus?: boolean }) => void }>();
const query = ref('');

const values = computed(() => (Array.isArray(model.value) ? model.value : model.value === null ? [] : [model.value]));
const selected = computed(() =>
    values.value.flatMap((value) => props.options.find((option) => option.value === value) ?? []),
);

const groups = computed(() => {
    const grouped = new Map<string, XOption[]>();

    for (const option of searchOptions(props.options, query.value)) {
        const key = option.group ?? '';

        grouped.set(key, [...(grouped.get(key) ?? []), option]);
    }

    return [...grouped];
});

const trigger = computed(() => ({
    role: 'combobox',
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': open.value,
    'aria-controls': open.value ? listId : undefined,
    onKeydown: openWithArrows,
}));

function openWithArrows(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        open.value = true;
    }
}

function update(next: unknown): void {
    model.value = next as XOptionValue | XOptionValue[];
}

function onSelect(): void {
    if (!props.multiple) {
        open.value = false;
    }
}

/** With a search box, Reka leaves the list at the top, which can hide the current choice. */
function showSelected(): void {
    if (props.filter && values.value.length > 0) {
        setTimeout(() => listbox.value?.highlightItem(values.value[0]!, { focus: false }), 20);
    }
}

watch(open, (isOpen) => {
    if (isOpen) {
        query.value = '';
    }
});
</script>

<template>
    <PopoverRoot v-model:open="open">
        <slot name="trigger" :trigger="trigger" :selected="selected" :open="open" />
        <PopoverPortal>
            <PopoverContent
                align="start"
                :side-offset="4"
                :collision-padding="8"
                :aria-label="listLabel"
                :class="
                    cn(
                        menuClass,
                        'flex max-h-[min(20rem,var(--reka-popover-content-available-height))] w-(--reka-popover-trigger-width) max-w-[calc(100vw-1rem)] min-w-48 flex-col overflow-hidden',
                        props.class,
                    )
                "
                @open-auto-focus="showSelected"
            >
                <ListboxRoot
                    ref="listbox"
                    class="flex min-h-0 flex-col"
                    :model-value="multiple ? values : values[0]"
                    :multiple="multiple"
                    :selection-behavior="multiple ? 'toggle' : 'replace'"
                    highlight-on-hover
                    @update:model-value="update"
                >
                    <div v-if="filter" class="flex shrink-0 items-center gap-2 border-b border-border px-3">
                        <XIcon name="search" class="size-4 shrink-0 text-muted-foreground" />
                        <ListboxFilter
                            v-model="query"
                            auto-focus
                            role="searchbox"
                            :aria-label="searchPlaceholder"
                            :aria-controls="listId"
                            :placeholder="searchPlaceholder"
                            class="h-control-sm min-h-10 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
                        />
                    </div>
                    <ListboxContent :id="listId" :aria-label="listLabel" class="min-h-0 overflow-y-auto overscroll-contain p-1 outline-none">
                        <ListboxGroup v-for="[group, groupOptions] in groups" :key="group">
                            <ListboxGroupLabel v-if="group" class="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                                {{ group }}
                            </ListboxGroupLabel>
                            <ListboxItem
                                v-for="option in groupOptions"
                                :key="option.value"
                                v-slot="{ selected: isSelected }"
                                :value="option.value"
                                :disabled="option.disabled"
                                class="flex min-h-9 cursor-pointer items-center gap-3 rounded-[calc(var(--radius)-0.25rem)] px-3 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted"
                                @select="onSelect"
                            >
                                <span
                                    v-if="multiple"
                                    :class="
                                        cn(
                                            'flex size-4 shrink-0 items-center justify-center rounded-[min(var(--radius),0.25rem)] border border-border-strong',
                                            isSelected && 'border-primary bg-primary text-primary-foreground',
                                        )
                                    "
                                    aria-hidden="true"
                                >
                                    <XIcon name="check" v-if="isSelected" class="size-3" :stroke-extra="1" />
                                </span>
                                <span class="min-w-0 flex-1">
                                    <slot name="option" :option="option" :selected="isSelected">
                                        <span class="block truncate">{{ option.label }}</span>
                                        <span v-if="option.description" class="block truncate text-xs text-muted-foreground">
                                            {{ option.description }}
                                        </span>
                                    </slot>
                                </span>
                                <XIcon name="check" v-if="!multiple && isSelected" class="size-4 shrink-0" />
                            </ListboxItem>
                        </ListboxGroup>
                    </ListboxContent>
                    <p v-if="groups.length === 0" role="status" class="px-4 pb-5 text-center text-sm text-muted-foreground">{{ emptyText }}</p>
                </ListboxRoot>
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>
