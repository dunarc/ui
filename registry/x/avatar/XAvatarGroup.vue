<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import XAvatar from './XAvatar.vue';

const props = withDefaults(
    defineProps<{
        people: { name: string; src?: string | null }[];
        /** How many show before the rest become "+3". */
        max?: number;
        size?: 'xs' | 'sm' | 'md';
        colorful?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { max: 4, size: 'sm' },
);

const hidden = computed(() => props.people.slice(props.max));
/** Small enough that initials stay readable. */
const overlapClass = { xs: '-space-x-0.5', sm: '-space-x-1', md: '-space-x-1.5' };
const restClass = { xs: 'size-6 text-[0.625rem]', sm: 'size-8 text-xs', md: 'size-10 text-sm' };
</script>

<template>
    <div role="group" :aria-label="people.map((person) => person.name).join(', ')" :class="cn('x-avatar-group flex', overlapClass[size], props.class)">
        <XAvatar v-for="(person, index) in people.slice(0, max)" :key="index" decorative :name="person.name" :src="person.src" :size="size" :colorful="colorful" class="ring-2 ring-card" />
        <span v-if="hidden.length" aria-hidden="true" :title="hidden.map((person) => person.name).join(', ')" :class="cn('z-1 inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-card', restClass[size])">+{{ hidden.length }}</span>
    </div>
</template>
