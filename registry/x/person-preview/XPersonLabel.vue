<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';
import { cn } from '@/components/x/lib/utils';
import type { XPerson } from './types';

defineProps<{ person: XPerson; size: 'xs' | 'sm' | 'md'; avatarOnly?: boolean }>();

const presence = {
    online: { label: 'Online', class: 'bg-success-ink' },
    away: { label: 'Away', class: 'bg-warning' },
    busy: { label: 'Busy', class: 'bg-destructive-ink' },
    offline: { label: 'Offline', class: 'bg-muted-foreground' },
};
</script>

<template>
    <span class="relative inline-flex shrink-0">
        <XAvatar decorative :name="person.name" :src="person.src" :size="size" />
        <span v-if="person.presence" :class="cn('absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-card', presence[person.presence].class)" aria-hidden="true" />
    </span>
    <span :class="avatarOnly ? 'sr-only' : 'min-w-0'">
        <span class="block truncate font-medium">{{ person.name }}</span>
        <span v-if="person.role" class="block truncate text-xs text-muted-foreground">{{ person.role }}</span>
        <span v-if="person.presence" class="sr-only">, {{ presence[person.presence].label }}</span>
    </span>
</template>
