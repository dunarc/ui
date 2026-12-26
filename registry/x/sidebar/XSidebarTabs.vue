<script setup lang="ts">
import { computed } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XLink } from '@/components/x/link';
import { activeHref } from '@/components/x/nav-menu';
import { useSidebar } from './context';
import type { XSidebarTab } from './types';

const props = defineProps<{ tabs: XSidebarTab[]; current: string; label: string; /** A rounded bar with a gap around it, showing icons only. */ floating?: boolean }>();

const emit = defineEmits<{ tab: [tab: XSidebarTab] }>();

const { mobileOpen } = useSidebar();

const active = computed(() => activeHref([{ items: props.tabs.filter((tab) => !tab.primary) }], props.current));

function press(tab: XSidebarTab): void {
    if (tab.menu) {
        mobileOpen.value = true;
    }

    emit('tab', tab);
}

const barClass = computed(() => cn(
    'x-sidebar-tabs fixed z-30 flex items-center lg:hidden',
    props.floating
        ? 'inset-x-3.5 bottom-[max(0.875rem,env(safe-area-inset-bottom))] mx-auto h-16 max-w-md justify-between rounded-full border border-card-border bg-card px-2.5'
        : 'inset-x-0 bottom-0 justify-around border-t border-border bg-background/88 px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md',
));

const tabClass = computed(() => cn(
    'text-muted-foreground',
    props.floating
        ? 'grid size-12 place-items-center rounded-full aria-[current=page]:bg-muted aria-[current=page]:text-foreground'
        : 'flex min-h-12 w-16 flex-col items-center justify-center gap-1 rounded-lg text-[0.6875rem] aria-[current=page]:font-medium aria-[current=page]:text-primary-ink',
    focusClass,
));

const primaryClass = computed(() => cn('grid place-items-center bg-primary text-primary-foreground', props.floating ? 'size-12 rounded-full' : 'size-13 rounded-2xl', focusClass));
</script>

<template>
    <nav :aria-label="label" :class="barClass">
        <template v-for="tab in tabs" :key="tab.label">
            <XLink
                v-if="tab.primary"
                :href="tab.href"
                as="button"
                :type="tab.href ? undefined : 'button'"
                :aria-label="tab.label"
                :class="primaryClass"
                @click="press(tab)"
            >
                <XIcon :icon="tab.icon" v-if="tab.icon" class="size-5.5" aria-hidden="true" />
            </XLink>
            <XLink
                v-else
                :href="tab.href"
                as="button"
                :type="tab.href ? undefined : 'button'"
                :aria-current="tab.href && tab.href === active ? 'page' : undefined"
                :aria-haspopup="tab.menu ? 'dialog' : undefined"
                :class="tabClass"
                @click="press(tab)"
            >
                <XAvatar v-if="tab.avatar" :name="tab.avatar.name" :src="tab.avatar.src" :size="floating ? 'sm' : 'xs'" decorative />
                <XIcon :icon="tab.icon" v-else-if="tab.icon" class="size-5.5" aria-hidden="true" />
                <span :class="floating && 'sr-only'">{{ tab.label }}</span>
            </XLink>
        </template>
    </nav>
</template>
