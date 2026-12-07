<script setup lang="ts">
import { Check, ChevronsUpDown, LayoutList } from '@lucide/vue';
import { computed, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import { controlClass, focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import type { XSheetNavItem } from './types';

const model = defineModel<string>();

const props = withDefaults(
    defineProps<{
        items: XSheetNavItem[];
        /** Title of the sheet, such as "Settings". */
        title: string;
        /** Small line under the current choice. */
        hint?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { hint: 'Choose a section' },
);

const open = ref(false);
const current = computed(() => props.items.find((item) => item.value === model.value));

function choose(item: XSheetNavItem): void {
    model.value = item.value;
    open.value = false;
}
</script>

<template>
    <XBottomSheet v-model:open="open" :title="title">
        <template #trigger>
            <button type="button" :class="cn('x-sheet-nav flex min-h-control w-full items-center gap-3 rounded-lg px-control-x py-2 text-left', controlClass, props.class)">
                <component :is="current?.icon ?? LayoutList" class="size-5 shrink-0 text-muted-foreground" :stroke-width="1.5" aria-hidden="true" />
                <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm font-medium">{{ current?.label ?? title }}</span>
                    <span class="block truncate text-xs text-muted-foreground">{{ hint }}</span>
                </span>
                <ChevronsUpDown class="size-5 shrink-0 text-muted-foreground" :stroke-width="1.5" aria-hidden="true" />
            </button>
        </template>
        <nav :aria-label="title" class="-mx-2 flex flex-col gap-1">
            <XLink
                v-for="item in items"
                :key="item.value"
                as="button"
                v-bind="item.href ? {} : { type: 'button' }"
                :href="item.href"
                :aria-current="item.value === model ? (item.href ? 'page' : true) : undefined"
                :class="cn('flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium hover:bg-muted aria-[current]:bg-muted', focusClass, 'focus-visible:-outline-offset-2')"
                @click="choose(item)"
            >
                <component :is="item.icon" v-if="item.icon" class="size-5 shrink-0 text-muted-foreground" :stroke-width="1.5" aria-hidden="true" />
                <span class="min-w-0 flex-1">{{ item.label }}</span>
                <Check v-if="item.value === model" class="size-4 shrink-0" :stroke-width="1.5" aria-hidden="true" />
            </XLink>
        </nav>
    </XBottomSheet>
</template>
