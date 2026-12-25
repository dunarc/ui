<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';
import { XSelect, type XOption, type XOptionValue } from '@/components/x/select';

/** The chosen person's id, or an array of ids with `multiple`. */
const model = defineModel<XOptionValue | XOptionValue[] | null>({ default: null });

withDefaults(
    defineProps<{
        /** People: value is the id, label the name, description a role or email, image a photo. */
        options: XOption[];
        placeholder?: string;
        /** Choose several people. Each shows as a chip with their picture. */
        multiple?: boolean;
    }>(),
    { placeholder: 'Select a person' },
);
</script>

<template>
    <XSelect
        v-model="model"
        :options="options"
        :multiple="multiple"
        :display="multiple ? 'chips' : 'text'"
        filter
        search-placeholder="Search people…"
        empty-text="No people found."
        :placeholder="placeholder"
    >
        <template #value="{ option }">
            <span class="flex items-center gap-2">
                <XAvatar decorative size="xs" :name="option.label" :src="option.image" />
                <span class="truncate">{{ option.label }}</span>
            </span>
        </template>
        <template #chip="{ option }">
            <XAvatar decorative size="xs" class="-ml-2 size-5 text-[0.5rem]" :name="option.label" :src="option.image" />
            <span class="truncate">{{ option.label }}</span>
        </template>
        <template #option="{ option }">
            <span class="flex items-center gap-3">
                <XAvatar decorative size="sm" :name="option.label" :src="option.image" />
                <span class="min-w-0">
                    <span class="block truncate">{{ option.label }}</span>
                    <span v-if="option.description" class="block truncate text-xs text-muted-foreground">{{ option.description }}</span>
                </span>
            </span>
        </template>
    </XSelect>
</template>
