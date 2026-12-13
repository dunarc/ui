<script setup lang="ts">
import { DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, ListboxContent, ListboxFilter, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxRoot } from 'reka-ui';
import { computed, ref, useId, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { searchOptions } from '@/components/x/combobox';
import { XKbd } from '@/components/x/kbd';
import { backdropClass } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { XLoader } from '@/components/x/loaders';
import { useShortcut } from './keys';
import type { XCommandItem } from './types';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });
const query = defineModel<string>('query', { default: '' });

const props = withDefaults(
    defineProps<{
        items: XCommandItem[];
        /** The server filters instead. Watch `v-model:query`. */
        remote?: boolean;
        loading?: boolean;
        /** Opens with ⌘ or Ctrl and this letter. False turns it off. */
        shortcut?: string | false;
        placeholder?: string;
        emptyText?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { shortcut: 'k', placeholder: 'Search or jump to…', emptyText: 'Nothing found.' },
);

const emit = defineEmits<{ select: [item: XCommandItem] }>();

defineSlots<{ footer?: () => unknown }>();

const listId = useId();
const listbox = ref<{ highlightFirstItem: () => void }>();

const groups = computed(() => {
    const grouped = new Map<string, XCommandItem[]>();

    for (const item of props.remote ? props.items : searchOptions(props.items, query.value)) {
        grouped.set(item.group ?? '', [...(grouped.get(item.group ?? '') ?? []), item]);
    }

    return [...grouped];
});

/** Enter should always run the top result. */
function highlightFirst(): void {
    setTimeout(() => listbox.value?.highlightFirstItem(), 20);
}

function choose(item: XCommandItem): void {
    emit('select', item);
    open.value = false;
}

useShortcut(() => props.shortcut, () => (open.value = !open.value));

watch(open, () => (query.value = ''));
watch(() => props.items, () => open.value && highlightFirst());
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                :aria-describedby="undefined"
                :class="
                    cn(
                        'x-command-palette fixed top-[max(1rem,10dvh)] left-1/2 z-50 flex max-h-[min(32rem,80dvh)] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-card border border-border bg-card text-card-foreground outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in motion-reduce:animate-none',
                        props.class,
                    )
                "
                @open-auto-focus="highlightFirst"
            >
                <DialogTitle class="sr-only">{{ placeholder }}</DialogTitle>
                <ListboxRoot ref="listbox" highlight-on-hover class="flex min-h-0 flex-1 flex-col">
                    <div class="flex shrink-0 items-center gap-3 border-b border-border px-5">
                        <XIcon name="search" class="size-5 shrink-0 text-muted-foreground" />
                        <ListboxFilter v-model="query" auto-focus role="searchbox" :aria-label="placeholder" :aria-controls="listId" :placeholder="placeholder" class="h-14 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
                        <XLoader v-if="loading" size="sm" />
                    </div>
                    <ListboxContent :id="listId" aria-label="Results" class="relative isolate min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 outline-none">
                        <XHighlight selector="[data-highlighted]" class="rounded-lg" />
                        <ListboxGroup v-for="[group, groupItems] in groups" :key="group">
                            <ListboxGroupLabel v-if="group" class="px-3 pt-3 pb-1.5 text-xs font-medium text-muted-foreground">{{ group }}</ListboxGroupLabel>
                            <ListboxItem
                                v-for="item in groupItems"
                                :key="item.value"
                                as-child
                                :value="item.value"
                                :disabled="item.disabled"
                                @select="choose(item)"
                            >
                                <XLink
                                    as="div"
                                    :href="item.href"
                                    class="relative z-1 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted [[data-highlight]_&]:data-highlighted:bg-transparent"
                                >
                                    <XIcon :icon="item.icon" v-if="item.icon" class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                    <span class="min-w-0 flex-1">
                                        <span class="block truncate font-medium">{{ item.label }}</span>
                                        <span v-if="item.description" class="block truncate text-xs text-muted-foreground">{{ item.description }}</span>
                                    </span>
                                    <span v-if="item.shortcut" class="hidden gap-1 sm:flex"><XKbd v-for="key in item.shortcut" :key="key">{{ key }}</XKbd></span>
                                </XLink>
                            </ListboxItem>
                        </ListboxGroup>
                    </ListboxContent>
                    <p v-if="groups.length === 0" role="status" class="px-5 pb-12 text-center text-sm text-muted-foreground">{{ loading ? 'Searching…' : emptyText }}</p>
                </ListboxRoot>
                <div class="hidden shrink-0 items-center gap-4 border-t border-border px-5 py-3 text-xs text-muted-foreground sm:flex">
                    <slot name="footer">
                        <span class="flex items-center gap-1.5"><XKbd>↑</XKbd><XKbd>↓</XKbd>Move</span>
                        <span class="flex items-center gap-1.5"><XKbd><XIcon name="enter" class="size-3" /></XKbd>Open</span>
                        <span class="flex items-center gap-1.5"><XKbd>Esc</XKbd>Close</span>
                    </slot>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
