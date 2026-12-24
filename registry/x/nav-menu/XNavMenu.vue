<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import { computed, provide, reactive, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { xConfig } from '@/components/x/config';
import { XDropdownMenu, XDropdownMenuLabel } from '@/components/x/dropdown-menu';
import { navRowClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { XTooltip } from '@/components/x/tooltip';
import { activeHref } from './active';
import { navMenuKey, RenderAction } from './context';
import type { XNavGroup, XNavIndicator, XNavItem } from './types';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import XNavMenuFlyout from './XNavMenuFlyout.vue';
import XNavMenuList from './XNavMenuList.vue';

const props = withDefaults(
    defineProps<{
        /** Links in labelled groups. */
        groups?: XNavGroup[];
        /** Links without groups. Use this or groups. */
        items?: XNavItem[];
        /** Address of the current page, which highlights its link and opens its parents. With Inertia: usePage().url. */
        current: string;
        /** Icons only. Children open in a menu to the side. */
        collapsed?: boolean;
        /** Names the menu for screen readers. */
        label?: string;
        /** How children show they belong to their parent. */
        indicator?: XNavIndicator;
        /** For curves and arrows: a branch to every child, or only the path to the current page. */
        branches?: 'all' | 'current';
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Main', indicator: 'line', branches: 'all', ...xConfig.components.navMenu },
);

const emit = defineEmits<{ /** A link was clicked. */ navigate: [item: XNavItem] }>();

const slots = defineSlots<{
    /** A button at the end of a row, such as a menu of actions. Shown on every row; render nothing for rows that need none. */
    action?: (props: { item: XNavItem }) => unknown;
}>();

const allGroups = computed<XNavGroup[]>(() => props.groups ?? [{ items: props.items ?? [] }]);
const active = computed(() => activeHref(allGroups.value, props.current));
const isActive = (item: XNavItem): boolean => item.href !== undefined && item.href === active.value;
const leadsToActive = (item: XNavItem): boolean => isActive(item) || (item.children?.some(leadsToActive) ?? false);

/** Open parents, by the path of labels that leads to them. */
const open = reactive(new Set<string>());

/** Opens every parent above the current page, and leaves the others as they are. */
function openToActive(): void {
    const walk = (items: XNavItem[], parentKey: string): void => {
        for (const item of items) {
            if (item.children?.length && leadsToActive(item)) {
                open.add(`${parentKey}/${item.label}`);
                walk(item.children, `${parentKey}/${item.label}`);
            }
        }
    };

    allGroups.value.forEach((group, index) => walk(group.items, `${index}`));
}

watch(active, openToActive, { immediate: true });

provide(navMenuKey, {
    indicator: () => props.indicator,
    currentOnly: () => props.branches === 'current',
    isActive,
    leadsToActive,
    isOpen: (key) => open.has(key),
    setOpen: (key, value) => (value ? open.add(key) : open.delete(key)),
    navigate: (item) => emit('navigate', item),
    hasAction: () => Boolean(slots.action),
    action: (item) => slots.action?.({ item }) as never,
});

const rowClass = cn(
    navRowClass,
    'relative z-1 min-h-10 gap-3 px-3 font-medium aria-[current=page]:bg-muted aria-[current=page]:text-foreground [[data-highlight]_&]:aria-[current=page]:bg-transparent [[data-hover-highlight]_&]:hover:bg-transparent',
);

/** Arrow keys move between the rows that show; right and left open and close parents. */
function onKeydown(event: KeyboardEvent): void {
    const nav = event.currentTarget as HTMLElement;
    const row = (event.target as HTMLElement).closest<HTMLElement>('[data-nav-row]');

    if (!row || !nav.contains(row)) {
        return;
    }

    const rows = [...nav.querySelectorAll<HTMLElement>('[data-nav-row]')];
    const index = rows.indexOf(row);
    const parent = row.hasAttribute('aria-expanded');
    const expanded = row.getAttribute('aria-expanded') === 'true';
    const move = { ArrowDown: rows[index + 1], ArrowUp: rows[index - 1], Home: rows[0], End: rows.at(-1) }[event.key];

    if (move) {
        event.preventDefault();
        move.focus();
    } else if (event.key === 'ArrowRight' && parent && !expanded && !props.collapsed) {
        event.preventDefault();
        row.click();
    } else if (event.key === 'ArrowLeft' && parent && expanded) {
        event.preventDefault();
        row.click();
    } else if (event.key === 'ArrowLeft') {
        const group = (parent ? row.parentElement?.parentElement : row.parentElement)?.closest('[data-nav-group]');

        if (group) {
            event.preventDefault();
            group.querySelector<HTMLElement>(':scope > [data-nav-row]')?.focus();
        }
    }
}
</script>

<template>
    <nav :aria-label="label" :class="cn('relative isolate flex flex-col gap-5', props.class)" @keydown="onKeydown">
        <!-- One glides to the current page when it changes, the other follows the pointer over the rows. -->
        <XHighlight selector="[aria-current='page']" class="rounded-lg" />
        <XHighlight selector="[data-highlighted]" follow="[data-nav-row]" class="rounded-lg" />
        <div v-for="(group, groupIndex) in allGroups" :key="groupIndex" class="flex flex-col gap-1">
            <p v-if="group.label && !collapsed" class="px-3 pb-1 text-xs font-medium text-muted-foreground">{{ group.label }}</p>
            <hr v-else-if="collapsed && groupIndex > 0" class="mx-2 mb-2 border-border" />
            <ul class="flex flex-col gap-1">
                <template v-for="item in group.items" :key="item.label">
                    <li v-if="item.children?.length && collapsed">
                        <XDropdownMenu side="right" align="start">
                            <template #trigger>
                                <button type="button" data-nav-row :aria-label="item.label" :class="cn(rowClass, 'justify-center px-0', leadsToActive(item) && 'bg-muted text-foreground')">
                                    <XIcon :icon="item.icon" class="size-5 shrink-0" aria-hidden="true" />
                                </button>
                            </template>
                            <XDropdownMenuLabel>{{ item.label }}</XDropdownMenuLabel>
                            <XNavMenuFlyout :items="item.children" />
                        </XDropdownMenu>
                    </li>

                    <CollapsibleRoot
                        v-else-if="item.children?.length"
                        as="li"
                        data-nav-group
                        :open="open.has(`${groupIndex}/${item.label}`)"
                        @update:open="$event ? open.add(`${groupIndex}/${item.label}`) : open.delete(`${groupIndex}/${item.label}`)"
                    >
                        <CollapsibleTrigger data-nav-row :class="cn(rowClass, 'group', leadsToActive(item) && 'text-foreground')">
                            <XIcon :icon="item.icon" v-if="item.icon" class="size-5 shrink-0" aria-hidden="true" />
                            <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                            <XBadge v-if="item.badge !== undefined" :tone="item.badgeTone">{{ item.badge }}</XBadge>
                            <XIcon name="chevronDown" class="size-4 shrink-0 transition-transform duration-(--x-motion-duration) ease-motion group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                        </CollapsibleTrigger>
                        <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse data-[state=open]:animate-expand motion-reduce:animate-none">
                            <XNavMenuList :items="item.children" :parent-key="`${groupIndex}/${item.label}`" :depth="1" />
                        </CollapsibleContent>
                    </CollapsibleRoot>

                    <li v-else class="relative">
                        <XTooltip :text="item.label" side="right" :disabled="!collapsed">
                            <XLink
                                data-nav-row
                                :href="item.href"
                                :external="item.external"
                                :aria-current="isActive(item) ? 'page' : undefined"
                                :aria-label="collapsed ? item.label : undefined"
                                :class="cn(rowClass, collapsed && 'justify-center px-0', !collapsed && slots.action && 'pe-10')"
                                @click="emit('navigate', item)"
                            >
                                <XIcon :icon="item.icon" v-if="item.icon" class="size-5 shrink-0" aria-hidden="true" />
                                <span v-else-if="item.color" class="grid size-5 shrink-0 place-items-center" aria-hidden="true"><span class="size-2.5 rounded-[3px]" :style="{ background: item.color }" /></span>
                                <span v-else-if="item.dot" class="grid size-5 shrink-0 place-items-center" aria-hidden="true"><span class="size-[7px] rounded-full" :style="{ background: item.dot }" /></span>
                                <template v-if="!collapsed">
                                    <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                                    <XBadge v-if="item.badge !== undefined" :tone="item.badgeTone">{{ item.badge }}</XBadge>
                                </template>
                                <span v-else-if="item.badge !== undefined" class="absolute top-1.5 right-2.5 size-2 rounded-full bg-primary-ink" aria-hidden="true" />
                            </XLink>
                        </XTooltip>
                        <RenderAction v-if="!collapsed" :item="item" class="absolute inset-y-0 right-2 z-2 flex items-center" />
                    </li>
                </template>
            </ul>
        </div>
    </nav>
</template>
