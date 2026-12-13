<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import type { XBreadcrumbItem } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        items: XBreadcrumbItem[];
        /** The most items shown before the middle ones fold into a menu. The first and the last two always show. */
        max?: number;
        class?: HTMLAttributes['class'];
    }>(),
    { max: 4 },
);

const count = computed(() => props.items.length);

/** On wide screens, the middle items that fold into a menu after the first one. */
const folded = computed(() => (count.value > Math.max(props.max, 3) ? props.items.slice(1, count.value - (Math.max(props.max, 3) - 2)) : []));

/** Phones show the parent and the current page, with everything above them in a menu. */
const above = computed(() => props.items.slice(0, Math.max(0, count.value - 2)));

function visibility(index: number): string | undefined {
    const onPhone = index >= count.value - 2;
    const onWide = !folded.value.includes(props.items[index]!);

    return onPhone ? (onWide ? undefined : 'sm:hidden') : onWide ? 'hidden sm:flex' : 'hidden';
}

const linkClass = cn('flex max-w-40 min-w-0 items-center gap-1.5 rounded-sm text-muted-foreground', focusClass);
const moreClass = cn('flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[state=open]:bg-muted', focusClass);
</script>

<template>
    <nav aria-label="Breadcrumb" :class="cn('x-breadcrumb min-w-0', props.class)">
        <ol class="flex min-w-0 items-center gap-1.5 text-sm">
            <!-- Phones: everything above the parent, in a menu. -->
            <li v-if="above.length" class="flex shrink-0 items-center gap-1.5 sm:hidden">
                <XDropdownMenu align="start">
                    <template #trigger>
                        <button type="button" :class="moreClass" :aria-label="`${above.length} more ${above.length === 1 ? 'page' : 'pages'}`"><XIcon name="moreHorizontal" class="size-4" /></button>
                    </template>
                    <XDropdownMenuItem v-for="(item, index) in above" :key="index" :href="item.href" :icon="item.icon">{{ item.title }}</XDropdownMenuItem>
                </XDropdownMenu>
                <XIcon name="chevronRight" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </li>

            <template v-for="(item, index) in items" :key="index">
                <li :class="cn('flex min-w-0 items-center gap-1.5', visibility(index), index < count - 1 && 'shrink-0')">
                    <span v-if="index === count - 1" aria-current="page" class="flex min-w-0 items-center gap-1.5 font-medium">
                        <XIcon :icon="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
                        <span :class="item.iconOnly && item.icon ? 'sr-only' : 'truncate'">{{ item.title }}</span>
                    </span>
                    <template v-else>
                        <XLink :href="item.href" :class="cn(linkClass, item.href && 'transition-colors hover:text-foreground')">
                            <XIcon :icon="item.icon" v-if="item.icon" class="size-4 shrink-0" aria-hidden="true" />
                            <span :class="item.iconOnly && item.icon ? 'sr-only' : 'truncate'">{{ item.title }}</span>
                        </XLink>
                        <XIcon name="chevronRight" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </template>
                </li>

                <!-- Wide screens: the middle of a deep path, in a menu after the first item. -->
                <li v-if="index === 0 && folded.length" class="hidden shrink-0 items-center gap-1.5 sm:flex">
                    <XDropdownMenu align="start">
                        <template #trigger>
                            <button type="button" :class="moreClass" :aria-label="`${folded.length} more ${folded.length === 1 ? 'page' : 'pages'}`"><XIcon name="moreHorizontal" class="size-4" /></button>
                        </template>
                        <XDropdownMenuItem v-for="(hidden, number) in folded" :key="number" :href="hidden.href" :icon="hidden.icon">{{ hidden.title }}</XDropdownMenuItem>
                    </XDropdownMenu>
                    <XIcon name="chevronRight" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </li>
            </template>
        </ol>
    </nav>
</template>
