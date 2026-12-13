<script setup lang="ts">
import { TreeItem, TreeRoot } from 'reka-ui';
import { computed, reactive, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import type { XIconName } from '@/components/x/lib/icons';
import { cn } from '@/components/x/lib/utils';
import type { XTreeId, XTreeItem, XTreeLoad, XTreeSelection } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

/** The selected id, or a list of ids when selection is multiple. */
const model = defineModel<XTreeId | XTreeId[] | null>();
/** Ids of the open folders. */
const expanded = defineModel<XTreeId[]>('expanded', { default: () => [] });

const props = withDefaults(
    defineProps<{
        items: XTreeItem[];
        /** Names the tree for screen readers. */
        label: string;
        /** Multiple puts a checkbox on every row, and a folder shows whether all, some or none of its rows are ticked. */
        selection?: XTreeSelection;
        /** Fetches the rows of a folder marked hasChildren the first time it opens. */
        load?: XTreeLoad;
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { selection: 'single' },
);

const emit = defineEmits<{
    /** A file was clicked or had Enter pressed on it. Single selection only. */
    open: [item: XTreeItem];
}>();

defineSlots<{
    /** After the label, such as a dot for a changed file. */
    end?: (props: { item: XTreeItem }) => unknown;
}>();

const multiple = computed(() => props.selection === 'multiple');

/** Row height, indent per level and the space before the chevron, in pixels. */
const rowHeight = 28;
const indent = 16;
const inset = 6;

const keyOf = (item: Partial<XTreeItem> | undefined) => String(item?.id);

/** Rows fetched by load, by folder id. */
const loaded = reactive(new Map<string, XTreeItem[]>());
const loading = reactive(new Set<string>());
const requests = new Map<string, Promise<void>>();

function childrenOf(item: XTreeItem): XTreeItem[] | undefined {
    if (item.children) return item.children;
    const key = keyOf(item);
    if (loaded.has(key)) return loaded.get(key);
    return item.hasChildren ? [] : undefined;
}

const byKey = computed(() => {
    const map = new Map<string, XTreeItem>();
    const walk = (list: XTreeItem[]) => {
        for (const item of list) {
            map.set(keyOf(item), item);
            const children = childrenOf(item);
            if (children) walk(children);
        }
    };
    walk(props.items);
    return map;
});

const selectedIds = computed<XTreeId[]>(() => {
    if (model.value == null) return [];
    return Array.isArray(model.value) ? model.value : [model.value];
});

const treeModel = computed(() => {
    const found = selectedIds.value.map((id) => byKey.value.get(String(id))).filter((item) => item !== undefined);
    return multiple.value ? found : found[0];
});

function onModel(value: XTreeItem | XTreeItem[] | undefined) {
    if (!multiple.value) {
        model.value = Array.isArray(value) ? (value[0]?.id ?? null) : (value?.id ?? null);
        return;
    }
    const picked = (Array.isArray(value) ? value : value ? [value] : []).map((item) => item.id);
    // Ids inside folders that have not loaded yet stay ticked.
    const unseen = selectedIds.value.filter((id) => !byKey.value.has(String(id)));
    model.value = [...new Set([...picked, ...unseen])];
}

const expandedKeys = computed(() => expanded.value.map(String));
const isLoadingOpen = (key: string) => loading.has(key) && expandedKeys.value.includes(key);

function onExpanded(keys: string[]) {
    expanded.value = keys.map((key) => byKey.value.get(key)?.id ?? key);
}

function startLoad(item: XTreeItem) {
    const key = keyOf(item);
    if (!props.load || item.children || loaded.has(key) || requests.has(key)) return;
    loading.add(key);
    const request = props
        .load(item)
        .then((children) => {
            loaded.set(key, children);
        })
        .catch(() => {
            // Closed again so the next open tries once more.
            requests.delete(key);
            expanded.value = expanded.value.filter((id) => String(id) !== key);
        })
        .finally(() => loading.delete(key));
    requests.set(key, request);
}

watch(
    expandedKeys,
    (keys) => {
        for (const key of keys) {
            const item = byKey.value.get(key);
            if (item?.hasChildren) startLoad(item);
        }
    },
    { immediate: true },
);

function descendants(item: XTreeItem): XTreeItem[] {
    return (childrenOf(item) ?? []).flatMap((child) => [child, ...descendants(child)]);
}

/** Tells screen readers when a folder is only partly ticked. */
function checked(item: XTreeItem) {
    if (!multiple.value) return undefined;
    const ids = new Set(selectedIds.value.map(String));
    const inside = descendants(item);
    const some = inside.some((child) => ids.has(keyOf(child)));
    if (some && !inside.every((child) => ids.has(keyOf(child)))) return 'mixed';
    return ids.has(keyOf(item)) ? 'true' : 'false';
}

type TreeEvent = CustomEvent<{ originalEvent: Event }>;

const fromCheckbox = (event: TreeEvent) => event.detail.originalEvent.target instanceof Element && !!event.detail.originalEvent.target.closest('[data-tree-check]');
const isClick = (event: TreeEvent) => event.detail.originalEvent.type === 'click';

function onSelect(event: TreeEvent, item: XTreeItem, hasChildren: boolean) {
    const original = event.detail.originalEvent;
    if (multiple.value) {
        // Clicking a folder's name opens it; only its box ticks it.
        if (hasChildren && isClick(event) && !fromCheckbox(event)) event.preventDefault();
        return;
    }
    if (!hasChildren && (isClick(event) || (original instanceof KeyboardEvent && original.key === 'Enter'))) emit('open', item);
}

function onToggle(event: TreeEvent) {
    if (multiple.value && fromCheckbox(event)) event.preventDefault();
}

const extensionIcons: Record<string, XIconName> = {};
const iconGroups: [XIconName, string[]][] = [
    ['fileCode', ['vue', 'ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs', 'php', 'py', 'rb', 'go', 'rs', 'java', 'kt', 'swift', 'c', 'h', 'cpp', 'cs', 'html', 'css', 'scss', 'sh', 'sql', 'xml', 'yml', 'yaml', 'toml']],
    ['fileJson', ['json']],
    ['fileText', ['md', 'mdx', 'txt', 'log', 'rtf']],
    ['fileImage', ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'avif', 'ico', 'bmp']],
    ['fileSheet', ['csv', 'tsv', 'xls', 'xlsx', 'ods']],
    ['filePdf', ['pdf']],
];
for (const [name, extensions] of iconGroups) for (const extension of extensions) extensionIcons[extension] = name;

function fileIcon(label: string): XIconName {
    const dot = label.lastIndexOf('.');
    return dot > 0 ? (extensionIcons[label.slice(dot + 1).toLowerCase()] ?? 'file') : 'file';
}

/** One guide line for each level above the row, under the chevron of that level. */
const guides = (level: number) => Array.from({ length: level - 1 }, (_, depth) => inset + depth * indent + 8);

const rowStyle = (level: number) => ({ paddingLeft: `${inset + (level - 1) * indent}px`, '--reka-collapsible-content-height': `${rowHeight}px` });

const rowClass = cn(
    'group/row relative flex h-7 cursor-default items-center gap-1.5 overflow-hidden rounded-md pr-2 text-sm text-foreground select-none hover:bg-muted/60 focus-visible:bg-muted/60 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-transparent data-selected:bg-muted',
    focusClass,
    'focus-visible:-outline-offset-2',
);

const checkClass =
    'flex size-4 shrink-0 items-center justify-center rounded-[min(var(--radius),0.25rem)] border border-border-strong bg-card text-primary-foreground transition-colors data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary';

const motionClass = {
    enterActiveClass: 'animate-expand motion-reduce:animate-none',
    leaveActiveClass: 'animate-collapse motion-reduce:animate-none',
};
</script>

<template>
    <TreeRoot
        :items="items"
        :get-key="keyOf"
        :get-children="childrenOf"
        :model-value="treeModel"
        :expanded="expandedKeys"
        :multiple="multiple"
        :propagate-select="multiple"
        :bubble-select="multiple"
        :selection-behavior="multiple ? 'toggle' : 'replace'"
        :disabled="disabled"
        :aria-label="label"
        :class="cn('x-tree-view flex flex-col', props.class)"
        @update:model-value="onModel"
        @update:expanded="onExpanded"
        v-slot="{ flattenItems }"
    >
        <TransitionGroup v-bind="motionClass">
            <template v-for="row in flattenItems" :key="row._id">
                <TreeItem
                    v-bind="row.bind"
                    :disabled="row.value.disabled"
                    :aria-busy="loading.has(row._id) || undefined"
                    :aria-checked="checked(row.value)"
                    :class="rowClass"
                    :style="rowStyle(row.level)"
                    v-slot="{ isExpanded, isSelected, isIndeterminate }"
                    @select="onSelect($event, row.value, row.hasChildren)"
                    @toggle="onToggle"
                >
                    <span v-for="left in guides(row.level)" :key="left" class="pointer-events-none absolute inset-y-0 w-px bg-border" :style="{ left: `${left}px` }" aria-hidden="true" />
                    <XIcon
                        name="chevronRight"
                        v-if="row.hasChildren"
                        :class="cn('size-4 shrink-0 text-muted-foreground transition-transform group-focus-visible/row:text-foreground duration-(--x-motion-duration) ease-motion motion-reduce:transition-none', isExpanded && 'rotate-90')"
                        aria-hidden="true"
                    />
                    <span v-else class="size-4 shrink-0" aria-hidden="true" />
                    <span
                        v-if="multiple"
                        data-tree-check
                        :data-state="isIndeterminate ? 'indeterminate' : isSelected ? 'checked' : 'unchecked'"
                        :class="checkClass"
                        aria-hidden="true"
                    >
                        <XIcon name="minus" v-if="isIndeterminate" class="size-3" :stroke-extra="1" />
                        <XIcon name="check" v-else-if="isSelected" class="size-3" :stroke-extra="1" />
                    </span>
                    <XIcon
                        :icon="row.value.icon"
                        :name="row.hasChildren ? (isExpanded ? 'folderOpen' : 'folder') : fileIcon(row.value.label)"
                        class="size-4 shrink-0 text-muted-foreground group-focus-visible/row:text-foreground"
                        aria-hidden="true"
                    />
                    <span class="min-w-0 flex-1 truncate">{{ row.value.label }}</span>
                    <slot name="end" :item="row.value" />
                </TreeItem>
                <li v-if="isLoadingOpen(row._id)" role="none" class="relative flex h-7 items-center overflow-hidden text-sm text-muted-foreground" :style="rowStyle(row.level + 1)">
                    <span v-for="left in guides(row.level + 1)" :key="left" class="pointer-events-none absolute inset-y-0 w-px bg-border" :style="{ left: `${left}px` }" aria-hidden="true" />
                    <span class="size-4 shrink-0" aria-hidden="true" />
                    <span role="status" class="flex items-center gap-1.5 pl-1.5">
                        <XIcon name="loading" class="size-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        Loading…
                    </span>
                </li>
            </template>
        </TransitionGroup>
    </TreeRoot>
</template>
