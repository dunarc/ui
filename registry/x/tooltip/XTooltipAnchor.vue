<script setup lang="ts">
import { injectTooltipRootContext, TooltipTrigger } from 'reka-ui';
import { onBeforeUnmount, onMounted, watch } from 'vue';
import type { XTooltipRequest } from './types';

const props = defineProps<{ request: XTooltipRequest }>();

const { request } = props;
const { element } = request;
const root = injectTooltipRootContext();

request.root = root;

// Reka's own trigger is never on the page. The element takes its place, for the position and for moving the pointer onto the bubble.
watch(root.trigger, () => root.onTriggerChange(element), { immediate: true, flush: 'sync' });

/** Keeps any description the element already has. */
function describe(open: boolean): void {
    const ids = (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id && id !== root.contentId);
    const value = [...ids, ...(open ? [root.contentId] : [])].join(' ');

    if (value) {
        element.setAttribute('aria-describedby', value);
    } else {
        element.removeAttribute('aria-describedby');
    }
}

watch(root.open, describe);
onMounted(() => (request.focus ? root.onOpen() : root.onTriggerEnter()));
onBeforeUnmount(() => describe(false));
</script>

<template>
    <TooltipTrigger as="span" :reference="element" />
</template>
