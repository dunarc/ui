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
        /** Square suits things that are not people, such as a project or a company. */
        shape?: 'circle' | 'square';
        /** Give each name its own background colour. */
        colorful?: boolean;
        /** Any CSS colour, such as a project's own. It tints the background, and the initials in a shade that is easy to read, and wins over `colorful`. */
        color?: string;
        /** Set when the name is already written beside it, so it is not read twice. */
        decorative?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'md', shape: 'circle', ...xConfig.components.avatar },
);

const sizeClass = {
    xs: 'size-6 text-[0.625rem]',
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-14 text-base',
    xl: 'size-20 text-xl',
};

const squareClass = {
    xs: 'rounded-[0.3125rem]',
    sm: 'rounded-md',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
};

const initials = computed(() => {
    const words = props.name.trim().split(/\s+/);
    const letters = words.length > 1 ? [words[0], words.at(-1)].map((word) => [...word!][0]) : [...words[0]!].slice(0, 2);

    return letters.join('').toUpperCase() || '?';
});

/** A tint of the colour given, with initials mixed towards the text colour to stay readable. Or with `colorful` the same colour for the same name, dark enough for white text. */
const color = computed(() => {
    if (props.color) {
        return { backgroundColor: `color-mix(in oklab, ${props.color} 16%, var(--color-card))`, color: `color-mix(in oklab, ${props.color} 70%, var(--color-foreground))` };
    }

    const hue = [...props.name.trim().toLowerCase()].reduce((total, letter) => (total * 31 + letter.codePointAt(0)!) % 360, 7);

    return props.colorful ? { backgroundColor: `hsl(${hue} 45% 32%)`, color: '#ffffff' } : undefined;
});
</script>

<template>
    <AvatarRoot
        v-bind="decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name }"
        :class="
            cn(
                'x-avatar inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted font-medium text-foreground select-none',
                sizeClass[size],
                shape === 'square' ? squareClass[size] : 'rounded-full',
                props.class,
            )
        "
        :style="color"
    >
        <AvatarImage v-if="src" :src="src" alt="" class="size-full object-cover" />
        <AvatarFallback>{{ initials }}</AvatarFallback>
    </AvatarRoot>
</template>
