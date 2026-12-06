<script setup lang="ts">
import { ChevronRight } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import type { XBreadcrumbItem } from './types';

const props = defineProps<{ items: XBreadcrumbItem[]; class?: HTMLAttributes['class'] }>();
</script>

<template>
    <nav aria-label="Breadcrumb" :class="cn('x-breadcrumb min-w-0', props.class)">
        <ol class="flex min-w-0 items-center gap-1.5 text-sm">
            <!-- Phones have room for the parent and the current page only. -->
            <li v-for="(item, index) in items" :key="index" :class="cn('flex min-w-0 items-center gap-1.5', index < items.length - 2 && 'hidden sm:flex', index < items.length - 1 && 'shrink-0')">
                <span v-if="index === items.length - 1" aria-current="page" class="truncate font-medium">{{ item.title }}</span>
                <template v-else>
                    <XLink :href="item.href" :class="cn('max-w-40 truncate rounded-sm text-muted-foreground', item.href && 'transition-colors hover:text-foreground', focusClass)">{{ item.title }}</XLink>
                    <ChevronRight class="size-3.5 shrink-0 text-muted-foreground" :stroke-width="1.5" aria-hidden="true" />
                </template>
            </li>
        </ol>
    </nav>
</template>
