<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { isInternal } from './internal';

const props = defineProps<{
    /** Without it, the plain element in `as` is rendered. */
    href?: string;
    as?: string;
    /** Opens in a new tab, as an ordinary link. */
    external?: boolean;
    /** Underlined, for links inside a sentence. */
    underline?: boolean;
    class?: HTMLAttributes['class'];
}>();

const internal = computed(() => !props.external && props.href !== undefined && isInternal(props.href));

/** RouterLink takes `to`, everything else takes `href`. */
const address = computed(() => {
    const link = xConfig.app.linkComponent;
    const usesTo = internal.value && typeof link === 'object' && 'props' in link && 'to' in (link.props ?? {});

    return usesTo ? { to: props.href } : { href: props.href };
});
</script>

<template>
    <component
        :is="internal ? xConfig.app.linkComponent : href === undefined ? (as ?? 'span') : 'a'"
        v-bind="{ ...address, ...(external && { target: '_blank', rel: 'noopener noreferrer' }) }"
        :class="
            cn(
                'x-link',
                underline && ['rounded-sm font-medium underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-current', focusClass],
                props.class,
            )
        "
    >
        <slot />
        <span v-if="external" class="sr-only"> (opens in a new tab)</span>
    </component>
</template>
