<script setup lang="ts">
import { Primitive } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import { XLoader, type XLoaderVariant } from '@/components/x/loaders';
import {
    xButtonVariants,
    type XButtonScheme,
    type XButtonSeverity,
    type XButtonShape,
    type XButtonSize,
} from './variants';

const props = withDefaults(
    defineProps<{
        severity?: XButtonSeverity;
        scheme?: XButtonScheme;
        size?: XButtonSize;
        shape?: XButtonShape;
        /** Square button for a single icon. Always pass an aria-label. */
        icon?: boolean;
        /** Full width. */
        block?: boolean;
        loading?: boolean;
        /** Overrides the project's default loader for this button. */
        loader?: XLoaderVariant;
        disabled?: boolean;
        type?: 'button' | 'submit' | 'reset';
        /** Style the single child element instead, such as a router link. */
        asChild?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { severity: 'primary', scheme: 'solid', size: 'md', shape: 'default', type: 'button', ...xConfig.components.button },
);

const inactive = computed(() => props.disabled || props.loading);

/** Links have no disabled attribute, so a child element gets the ARIA equivalent. */
const stateAttrs = computed(() =>
    props.asChild
        ? inactive.value
            ? { 'aria-disabled': true, tabindex: -1 }
            : {}
        : { type: props.type, disabled: inactive.value },
);
</script>

<template>
    <Primitive
        as="button"
        :as-child="asChild"
        v-bind="stateAttrs"
        :aria-busy="loading || undefined"
        :data-loading="loading ? '' : undefined"
        :class="cn(xButtonVariants({ severity, scheme, size, shape, icon, block }), props.class)"
    >
        <slot v-if="asChild" />
        <template v-else>
            <!-- Opacity, not visibility, so the button keeps its accessible name while loading. -->
            <span :class="cn('inline-flex min-w-0 items-center justify-center gap-[inherit]', block && 'w-full', loading && 'opacity-0')">
                <slot name="leading" />
                <slot />
                <slot name="trailing" />
            </span>
            <span v-if="loading" class="absolute inset-0 flex items-center justify-center">
                <XLoader :variant="loader" :size="size === 'lg' ? 'md' : 'sm'" />
            </span>
        </template>
    </Primitive>
</template>
