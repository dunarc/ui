<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { XAppLogo } from '@/components/x/app-logo';
import { xConfig } from '@/components/x/config';
import { XLink } from '@/components/x/link';

/*
 * The app's mark and name. Once a logo is set in components/x/config.ts, the logo shows instead.
 */
const props = withDefaults(
    defineProps<{
        href?: string;
        /** Only the mark, such as in a collapsed sidebar. */
        markOnly?: boolean;
        size?: 'md' | 'lg';
    }>(),
    { size: 'md' },
);

const page = usePage();
const hasLogo = Boolean(xConfig.app.logo.lightMode);
const initial = computed(() => page.props.name.trim().charAt(0).toUpperCase());
</script>

<template>
    <XAppLogo v-if="hasLogo" :href :height="props.size === 'lg' ? 32 : 28" />
    <XLink
        v-else
        :href
        :as="href ? undefined : 'span'"
        class="inline-flex items-center gap-2.5 text-foreground"
    >
        <span
            aria-hidden="true"
            :class="[
                'grid shrink-0 place-items-center rounded-[0.5625rem] bg-foreground font-semibold text-background',
                props.size === 'lg' ? 'size-8 text-base' : 'size-7.5 text-sm',
            ]"
        >
            {{ initial }}
        </span>
        <span
            :class="[
                'font-semibold tracking-tight',
                props.size === 'lg' ? 'text-[1.0625rem]' : 'text-base',
                markOnly && 'sr-only',
            ]"
        >
            {{ page.props.name }}
        </span>
    </XLink>
</template>
