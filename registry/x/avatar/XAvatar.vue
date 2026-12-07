<script setup lang="ts">
import { AvatarFallback, AvatarImage, AvatarRoot } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        name: string;
        /** Initials show until this loads, and when it is missing or broken. */
        src?: string | null;
        size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
        /** Give each name its own background colour. */
        colorful?: boolean;
        /** Set when the name is already written beside it, so it is not read twice. */
        decorative?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'md', ...xConfig.components.avatar },
);

const sizeClass = {
    xs: 'size-6 text-[0.625rem]',
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-14 text-base',
    xl: 'size-20 text-xl',
};

const initials = computed(() => {
    const words = props.name.trim().split(/\s+/);
    const letters = words.length > 1 ? [words[0], words.at(-1)].map((word) => [...word!][0]) : [...words[0]!].slice(0, 2);

    return letters.join('').toUpperCase() || '?';
});

/** The same name always gets the same colour, dark enough for white text. */
const color = computed(() => {
    const hue = [...props.name.trim().toLowerCase()].reduce((total, letter) => (total * 31 + letter.codePointAt(0)!) % 360, 7);

    return props.colorful ? { backgroundColor: `hsl(${hue} 45% 32%)`, color: '#ffffff' } : undefined;
});
</script>

<template>
    <AvatarRoot
        v-bind="decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name }"
        :class="
            cn(
                'x-avatar inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-medium text-foreground select-none',
                sizeClass[size],
                props.class,
            )
        "
        :style="color"
    >
        <AvatarImage v-if="src" :src="src" alt="" class="size-full object-cover" />
        <AvatarFallback>{{ initials }}</AvatarFallback>
    </AvatarRoot>
</template>
