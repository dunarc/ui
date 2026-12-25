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

const props = defineProps<{ tabs: XSidebarTab[]; current: string; label: string }>();

const emit = defineEmits<{ tab: [tab: XSidebarTab] }>();

const { mobileOpen } = useSidebar();

const active = computed(() => activeHref([{ items: props.tabs.filter((tab) => !tab.primary) }], props.current));

function press(tab: XSidebarTab): void {
    if (tab.menu) {
        mobileOpen.value = true;
    }

    emit('tab', tab);
}

const tabClass = cn('flex min-h-12 w-16 flex-col items-center justify-center gap-1 rounded-lg text-[0.6875rem] text-muted-foreground aria-[current=page]:font-medium aria-[current=page]:text-primary-ink', focusClass);
</script>

<template>
    <nav :aria-label="label" class="x-sidebar-tabs fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border bg-background/88 px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <template v-for="tab in tabs" :key="tab.label">
            <XLink
                v-if="tab.primary"
                :href="tab.href"
                as="button"
                :type="tab.href ? undefined : 'button'"
                :aria-label="tab.label"
                :class="cn('grid size-13 place-items-center rounded-2xl bg-primary text-primary-foreground', focusClass)"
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
                <XAvatar v-if="tab.avatar" :name="tab.avatar.name" :src="tab.avatar.src" size="xs" decorative />
                <XIcon :icon="tab.icon" v-else-if="tab.icon" class="size-5.5" aria-hidden="true" />
                {{ tab.label }}
            </XLink>
        </template>
    </nav>
</template>
