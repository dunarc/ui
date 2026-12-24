<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import { computed } from 'vue';
import { XBadge } from '@/components/x/badge';
import { navRowClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { RenderAction, useNavMenu } from './context';
import type { XNavItem } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import XNavMenuHook from './XNavMenuHook.vue';

/** The children of one item, with the lines that tie them to it. Calls itself for deeper levels. */
const props = defineProps<{ items: XNavItem[]; parentKey: string; depth: number }>();

const menu = useNavMenu();

/** The child that is the current page, or holds it. -1 when there is none here. */
const current = computed(() => props.items.findIndex((item) => menu.leadsToActive(item)));
const kind = computed(() => menu.indicator());
const branched = computed(() => kind.value === 'curve' || kind.value === 'arrow');
const currentOnly = computed(() => kind.value === 'hook' || (branched.value && menu.currentOnly()));

const rowClass = cn(
    navRowClass,
    'relative z-1 h-9 gap-2 px-3 aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground [[data-highlight]_&]:aria-[current=page]:bg-transparent [[data-hover-highlight]_&]:hover:bg-transparent',
);

/**
 * Each child draws its own piece of the line, so the line ends exactly at the last child.
 * The dark path to the current page sits above the grey pieces.
 */
function marks(index: number): string[] {
    const last = index === props.items.length - 1;
    const on = index === current.value;
    const before = index < current.value;
    const grey = 'bg-border-strong';
    const pieces: string[] = [];

    if (kind.value === 'line') {
        pieces.push(cn('absolute bottom-0 -left-4 w-px', index === 0 ? 'top-0' : '-top-1', grey));

        if (on) {
            pieces.push('absolute top-2 -left-[17px] z-1 h-5 w-[3px] rounded-full bg-foreground');
        }
    }

    if (kind.value === 'dots') {
        if (!last) {
            pieces.push(cn('absolute top-[18px] -bottom-[22px] -left-4 w-px', grey));
        }

        pieces.push(cn('absolute top-[14.5px] -left-[19px] z-1 size-[7px] rounded-full', on ? 'bg-foreground' : grey));
    }

    // Arrows are drawn in SVG in the template, so the head meets the line exactly.
    if (kind.value === 'curve') {
        if (currentOnly.value ? before : !last) {
            pieces.push(cn('absolute -top-1 bottom-0 -left-4', before ? 'z-1 w-[1.5px] bg-foreground' : cn('w-px', grey)));
        }

        if (on || !currentOnly.value) {
            pieces.push(cn('absolute -top-1 -left-4 h-[22px] w-3 rounded-bl-[9px]', on ? 'z-1 border-b-[1.5px] border-l-[1.5px] border-foreground' : 'border-b border-l border-border-strong'));
        }
    }

    return pieces;
}

/** The middle of a row, where a branch meets it. */
const middle = 18;

/** The branch and head of an arrow, in one stroke. Centred on the line above it, which is 1.5px dark or 1px grey. */
function arrowPath(on: boolean): string {
    const x = on ? 0.75 : 0.5;

    return `M${x} -4 V${middle - 8} Q${x} ${middle} ${x + 8} ${middle} H13 M9.5 ${middle - 3.5} L13 ${middle} L9.5 ${middle + 3.5}`;
}

const showArrow = (index: number) => kind.value === 'arrow' && (index === current.value || !currentOnly.value);

/** The line past a child to the next one. Dark above the current page. */
const showTrail = (index: number) => kind.value === 'arrow' && (currentOnly.value ? index < current.value : index < props.items.length - 1);

const keyOf = (item: XNavItem) => `${props.parentKey}/${item.label}`;
</script>

<template>
    <ul :class="cn('relative flex flex-col gap-1 py-1 pl-4', depth === 1 ? 'ml-[1.375rem]' : 'ml-3')">
        <XNavMenuHook v-if="kind === 'hook' && current >= 0" :index="current" />
        <template v-for="(item, index) in items" :key="item.label">
            <CollapsibleRoot v-if="item.children?.length" as="li" class="relative" data-nav-group :open="menu.isOpen(keyOf(item))" @update:open="menu.setOpen(keyOf(item), $event)">
                <CollapsibleTrigger data-nav-row :class="cn(rowClass, 'group', menu.leadsToActive(item) && 'font-medium text-foreground')">
                    <XIcon :icon="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
                    <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                    <XIcon name="chevronDown" class="size-4 shrink-0 transition-transform duration-(--x-motion-duration) ease-motion group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                </CollapsibleTrigger>
                <span v-for="(piece, number) in marks(index)" :key="number" :class="piece" aria-hidden="true" />
                <svg
                    v-if="showTrail(index)"
                    aria-hidden="true"
                    :class="cn('pointer-events-none absolute -top-1 -left-4 h-[calc(100%+0.25rem)] w-2 overflow-visible', index < current ? 'z-1 text-foreground' : 'text-border-strong')"
                >
                    <line :x1="index < current ? 0.75 : 0.5" :x2="index < current ? 0.75 : 0.5" y1="0" y2="100%" stroke="currentColor" :stroke-width="index < current ? 1.5 : 1" />
                </svg>
                <svg
                    v-if="showArrow(index)"
                    aria-hidden="true"
                    fill="none"
                    :class="cn('pointer-events-none absolute top-0 -left-4 size-px overflow-visible', index === current ? 'z-1 text-foreground' : 'text-border-strong')"
                >
                    <path :d="arrowPath(index === current)" stroke="currentColor" :stroke-width="index === current ? 1.5 : 1" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse data-[state=open]:animate-expand motion-reduce:animate-none">
                    <XNavMenuList :items="item.children" :parent-key="keyOf(item)" :depth="depth + 1" />
                </CollapsibleContent>
            </CollapsibleRoot>

            <li v-else class="relative">
                <div class="relative">
                    <XLink
                        data-nav-row
                        :href="item.href"
                        :external="item.external"
                        :aria-current="menu.isActive(item) ? 'page' : undefined"
                        :class="cn(rowClass, menu.hasAction() && 'pe-10')"
                        @click="menu.navigate(item)"
                    >
                        <XIcon :icon="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
                        <span v-else-if="item.color" class="grid size-4 shrink-0 place-items-center" aria-hidden="true"><span class="size-2 rounded-[3px]" :style="{ background: item.color }" /></span>
                        <span v-else-if="item.dot" class="grid size-4 shrink-0 place-items-center" aria-hidden="true"><span class="size-1.5 rounded-full" :style="{ background: item.dot }" /></span>
                        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                        <XBadge v-if="item.badge !== undefined" :tone="item.badgeTone">{{ item.badge }}</XBadge>
                        <XIcon name="chevronRight" v-if="kind === 'curve' && index === current" class="size-4 shrink-0" />
                    </XLink>
                    <RenderAction :item="item" class="absolute inset-y-0 right-2 z-2 flex items-center" />
                </div>
                <span v-for="(piece, number) in marks(index)" :key="number" :class="piece" aria-hidden="true" />
                <svg
                    v-if="showTrail(index)"
                    aria-hidden="true"
                    :class="cn('pointer-events-none absolute -top-1 -left-4 h-[calc(100%+0.25rem)] w-2 overflow-visible', index < current ? 'z-1 text-foreground' : 'text-border-strong')"
                >
                    <line :x1="index < current ? 0.75 : 0.5" :x2="index < current ? 0.75 : 0.5" y1="0" y2="100%" stroke="currentColor" :stroke-width="index < current ? 1.5 : 1" />
                </svg>
                <svg
                    v-if="showArrow(index)"
                    aria-hidden="true"
                    fill="none"
                    :class="cn('pointer-events-none absolute top-0 -left-4 size-px overflow-visible', index === current ? 'z-1 text-foreground' : 'text-border-strong')"
                >
                    <path :d="arrowPath(index === current)" stroke="currentColor" :stroke-width="index === current ? 1.5 : 1" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </li>
        </template>
    </ul>
</template>
