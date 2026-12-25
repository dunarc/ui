<script setup lang="ts" generic="T extends string">
import { DropdownMenuItemIndicator, DropdownMenuRadioGroup, DropdownMenuRadioItem } from 'reka-ui';
import { XAvatar } from '@/components/x/avatar';
import { cn } from '@/components/x/lib/utils';
import { menuItemClass } from './itemClass';
import XIcon from '@/components/x/lib/XIcon.vue';

const model = defineModel<T>();

defineProps<{
    options: {
        value: T;
        label: string;
        disabled?: boolean;
        /** A second line, such as what a role can do or "Owner · 8 members". */
        description?: string;
        /** A picture or initials before the label, such as a team's logo. */
        avatar?: { name: string; src?: string | null; shape?: 'circle' | 'square' };
        /** Keys shown on the right, such as ⌃2. */
        shortcut?: string;
    }[];
    /** Names the group for screen readers. */
    label?: string;
}>();
</script>

<template>
    <DropdownMenuRadioGroup :model-value="model" :aria-label="label" @update:model-value="model = $event as T">
        <DropdownMenuRadioItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            :class="cn(menuItemClass, option.description && 'items-start py-2')"
        >
            <XAvatar v-if="option.avatar" decorative size="sm" :shape="option.avatar.shape ?? 'square'" :name="option.avatar.name" :src="option.avatar.src ?? undefined" />
            <span class="min-w-0 flex-1">
                <span class="block truncate">{{ option.label }}</span>
                <span v-if="option.description" class="block text-xs leading-snug text-muted-foreground">{{ option.description }}</span>
            </span>
            <span :class="cn('flex shrink-0 items-center gap-2', option.description && 'self-center')">
                <span v-if="option.shortcut" class="text-xs text-muted-foreground">{{ option.shortcut }}</span>
                <span class="size-4"><DropdownMenuItemIndicator><XIcon name="check" class="size-4" /></DropdownMenuItemIndicator></span>
            </span>
        </DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
</template>
