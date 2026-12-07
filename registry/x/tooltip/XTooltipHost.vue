<script setup lang="ts">
import { TooltipProvider, TooltipRoot } from 'reka-ui';
import type { XTooltipRequest } from './types';
import XTooltipAnchor from './XTooltipAnchor.vue';
import XTooltipBubble from './XTooltipBubble.vue';

defineProps<{ request?: XTooltipRequest }>();
</script>

<!-- The one bubble that every v-tooltip shares. A new key for each opening puts it above dialogs that opened before it. -->
<template>
    <TooltipProvider>
        <TooltipRoot v-if="request" :key="request.id" :delay-duration="request.options.value.delay ?? 0">
            <XTooltipAnchor :request="request" />
            <XTooltipBubble :text="request.options.value.text" :side="request.options.value.side" :class="request.options.value.class" />
        </TooltipRoot>
    </TooltipProvider>
</template>
