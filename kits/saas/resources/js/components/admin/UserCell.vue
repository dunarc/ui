<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import type { AdminUserTag } from '@/types/admin';

/* A person in an admin list: photo, name with a label such as Suspended, and email. */
defineProps<{
    user: {
        name: string;
        email: string;
        avatar: string | null;
        tag: AdminUserTag;
    };
}>();

const tags = {
    admin: { label: 'App admin', tone: 'primary' },
    suspended: { label: 'Suspended', tone: 'danger' },
    unconfirmed: { label: 'Not confirmed', tone: 'warning' },
} as const;
</script>

<template>
    <span class="flex min-w-0 items-center gap-2.75">
        <XAvatar
            :name="user.name"
            :src="user.avatar"
            size="sm"
            colorful
            decorative
        />
        <span class="flex min-w-0 flex-col gap-px">
            <span class="flex min-w-0 items-center gap-1.75">
                <span class="truncate font-medium">{{ user.name }}</span>
                <XBadge v-if="user.tag" :tone="tags[user.tag].tone">{{
                    tags[user.tag].label
                }}</XBadge>
            </span>
            <span class="truncate text-[0.78125rem] text-muted-foreground">{{
                user.email
            }}</span>
        </span>
    </span>
</template>
