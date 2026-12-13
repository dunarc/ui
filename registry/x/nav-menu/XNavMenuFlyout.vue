<script setup lang="ts">
import { XDropdownMenuItem, XDropdownMenuSub } from '@/components/x/dropdown-menu';
import { useNavMenu } from './context';
import type { XNavItem } from './types';

/** The children of an item in a collapsed menu, as a dropdown. Deeper levels open to the side. */
defineProps<{ items: XNavItem[] }>();

const menu = useNavMenu();
</script>

<template>
    <template v-for="item in items" :key="item.label">
        <XDropdownMenuSub v-if="item.children?.length" :label="item.label" :icon="item.icon">
            <XNavMenuFlyout :items="item.children" />
        </XDropdownMenuSub>
        <XDropdownMenuItem
            v-else
            :href="item.href"
            :external="item.external"
            :icon="item.icon"
            :aria-current="menu.isActive(item) ? 'page' : undefined"
            class="aria-[current=page]:font-medium aria-[current=page]:text-foreground"
            @select="menu.navigate(item)"
        >
            {{ item.label }}
        </XDropdownMenuItem>
    </template>
</template>
