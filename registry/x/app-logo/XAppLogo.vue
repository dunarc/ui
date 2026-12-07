<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';

const props = withDefaults(
    defineProps<{
        /** Pixels. The width follows the file. */
        height?: number;
        href?: string;
        /** The surface behind it. By default it follows light and dark mode. */
        surface?: 'auto' | 'light' | 'dark';
        class?: HTMLAttributes['class'];
    }>(),
    { height: 32, surface: 'auto' },
);

const { name, logo } = xConfig.app;
const style = computed(() => ({ height: `${props.height / 16}rem` }));
</script>

<template>
    <!-- Both files are in the page and CSS picks one, so a server-rendered page never shows the wrong one. -->
    <XLink :href="href" :class="cn('x-app-logo inline-flex max-w-full shrink-0 items-center rounded-sm', href && focusClass, props.class)">
        <span v-if="!logo.lightMode" class="truncate text-lg font-semibold">{{ name }}</span>
        <template v-else>
            <img v-if="surface !== 'dark' || !logo.darkMode" :src="logo.lightMode" :alt="name" :style="style" :class="cn('w-auto max-w-full object-contain', surface === 'auto' && logo.darkMode && 'dark:hidden')" />
            <img v-if="surface !== 'light' && logo.darkMode" :src="logo.darkMode" :alt="name" :style="style" :class="cn('w-auto max-w-full object-contain', surface === 'auto' && 'hidden dark:block')" />
        </template>
    </XLink>
</template>
