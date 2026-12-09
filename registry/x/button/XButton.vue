<script setup lang="ts">
import { Primitive } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import { XLoader, type XLoaderVariant } from '@/components/x/loaders';
import {
    xButtonSuccess,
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
        /** Briefly confirms the action worked, such as after a save. The button keeps its width. */
        success?: boolean;
        /** What the button says while `success` is on. */
        successText?: string;
        /** Overrides the project's default loader for this button. */
        loader?: XLoaderVariant;
        disabled?: boolean;
        type?: 'button' | 'submit' | 'reset';
        /** Style the single child element instead, such as a router link. */
        asChild?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { severity: 'primary', scheme: 'solid', size: 'md', shape: 'default', type: 'button', success: undefined, successText: 'Saved', ...xConfig.components.button },
);

const inactive = computed(() => props.disabled || props.loading);

/**
 * Links have no disabled attribute, so a child element gets the ARIA equivalent.
 * A loading button is only marked aria-disabled, because the disabled attribute would take its focus away.
 */
const stateAttrs = computed(() =>
    props.asChild
        ? inactive.value
            ? { 'aria-disabled': true, tabindex: -1 }
            : {}
        : { type: props.type, disabled: props.disabled, 'aria-disabled': props.loading && !props.disabled ? true : undefined },
);

/** Runs before other click listeners, and stops a submit button from sending its form again. */
function blockWhileLoading(event: MouseEvent): void {
    if (!props.loading || props.asChild) return;
    event.preventDefault();
    event.stopImmediatePropagation();
}
</script>

<template>
    <Primitive
        as="button"
        :as-child="asChild"
        v-bind="stateAttrs"
        :aria-busy="loading || undefined"
        @click.capture="blockWhileLoading"
        :data-loading="loading ? '' : undefined"
        :data-success="success && !asChild ? '' : undefined"
        :class="cn(xButtonVariants({ severity, scheme, size, shape, icon, block }), success && !asChild && xButtonSuccess[scheme], props.class)"
    >
        <slot v-if="asChild" />
        <template v-else>
            <!-- The success label shares the cell of the hidden content, so the button keeps its width. -->
            <span :class="cn('grid min-w-0 place-items-center gap-[inherit]', block && 'w-full grid-cols-[minmax(0,1fr)]')">
                <!-- Opacity, not visibility, so the button keeps its accessible name while loading. -->
                <span
                    :class="cn('col-start-1 row-start-1 inline-flex min-w-0 items-center justify-center gap-[inherit]', block && 'w-full', loading && 'opacity-0', success && 'invisible')"
                >
                    <slot name="leading" />
                    <slot />
                    <slot name="trailing" />
                </span>
                <span v-if="success && !loading" aria-hidden="true" class="col-start-1 row-start-1 inline-flex items-center justify-center gap-[inherit]">
                    <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span v-if="!icon">{{ successText }}</span>
                </span>
            </span>
            <span v-if="loading" class="absolute inset-0 flex items-center justify-center">
                <XLoader :variant="loader" :size="size === 'lg' ? 'md' : 'sm'" />
            </span>
            <!-- In the page from the start whenever success is bound, so the change is announced. -->
            <span v-if="success !== undefined" role="status" class="sr-only">{{ success ? successText : '' }}</span>
        </template>
    </Primitive>
</template>
