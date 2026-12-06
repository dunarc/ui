<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import { computed } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuLabel } from '@/components/x/dropdown-menu';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { XTooltip } from '@/components/x/tooltip';
import { activeHref } from './active';
import type { XNavGroup, XNavItem } from './types';

const props = defineProps<{ groups: XNavGroup[]; current: string; /** Icons only. */ collapsed?: boolean; label: string }>();

defineEmits<{ navigate: [] }>();

const active = computed(() => activeHref(props.groups, props.current));
const isActive = (item: XNavItem): boolean => item.href !== undefined && item.href === active.value;
const hasActive = (item: XNavItem): boolean => item.children?.some(isActive) ?? false;

const rowClass = cn(
    'flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground',
    focusClass,
    'focus-visible:-outline-offset-2',
);
</script>

<template>
    <nav :aria-label="label" class="flex flex-col gap-5">
        <div v-for="(group, groupIndex) in groups" :key="groupIndex" class="flex flex-col gap-1">
            <p v-if="group.label && !collapsed" class="px-3 pb-1 text-xs font-medium text-muted-foreground">{{ group.label }}</p>
            <hr v-else-if="collapsed && groupIndex > 0" class="mx-2 mb-2 border-border" />
            <ul class="flex flex-col gap-1">
                <li v-for="item in group.items" :key="item.label">
                    <XDropdownMenu v-if="item.children && collapsed" side="right" align="start">
                        <template #trigger>
                            <button type="button" :aria-label="item.label" :class="cn(rowClass, 'justify-center px-0', hasActive(item) && 'bg-muted text-foreground')">
                                <component :is="item.icon" class="size-5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
                            </button>
                        </template>
                        <XDropdownMenuLabel>{{ item.label }}</XDropdownMenuLabel>
                        <XDropdownMenuItem v-for="child in item.children" :key="child.label" :href="child.href">{{ child.label }}</XDropdownMenuItem>
                    </XDropdownMenu>

                    <CollapsibleRoot v-else-if="item.children" :default-open="hasActive(item)">
                        <CollapsibleTrigger :class="cn(rowClass, 'group', hasActive(item) && 'text-foreground')">
                            <component :is="item.icon" v-if="item.icon" class="size-5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
                            <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                            <ChevronDown class="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" :stroke-width="1.5" />
                        </CollapsibleTrigger>
                        <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse data-[state=open]:animate-expand motion-reduce:animate-none">
                            <ul class="ml-[1.375rem] flex flex-col gap-1 border-l border-border py-1 pl-3">
                                <li v-for="child in item.children" :key="child.label">
                                    <XLink :href="child.href" :external="child.external" :aria-current="isActive(child) ? 'page' : undefined" :class="cn(rowClass, 'min-h-9')" @click="$emit('navigate')">
                                        <span class="min-w-0 flex-1 truncate">{{ child.label }}</span>
                                        <XBadge v-if="child.badge !== undefined">{{ child.badge }}</XBadge>
                                    </XLink>
                                </li>
                            </ul>
                        </CollapsibleContent>
                    </CollapsibleRoot>

                    <XTooltip v-else :text="item.label" side="right" :delay="0" :disabled="!collapsed">
                        <XLink
                            :href="item.href"
                            :external="item.external"
                            :aria-current="isActive(item) ? 'page' : undefined"
                            :aria-label="collapsed ? item.label : undefined"
                            :class="cn(rowClass, collapsed && 'relative justify-center px-0')"
                            @click="$emit('navigate')"
                        >
                            <component :is="item.icon" v-if="item.icon" class="size-5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
                            <template v-if="!collapsed">
                                <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                                <XBadge v-if="item.badge !== undefined">{{ item.badge }}</XBadge>
                            </template>
                            <span v-else-if="item.badge !== undefined" class="absolute top-1.5 right-2.5 size-2 rounded-full bg-primary-ink" aria-hidden="true" />
                        </XLink>
                    </XTooltip>
                </li>
            </ul>
        </div>
    </nav>
</template>
