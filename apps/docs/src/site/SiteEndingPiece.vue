<script setup lang="ts">
/** A small piece of the product that floats in one corner of SiteEnding. */
defineProps<{ corner: 'top-left' | 'bottom-left' | 'top-right' | 'bottom-right' }>();

const corners = {
    'top-left': 'top-[16%] left-[6%] -rotate-6',
    'bottom-left': 'bottom-[16%] left-[9%] rotate-4 [animation-delay:-2s] [animation-duration:7.5s]',
    'top-right': 'top-[18%] right-[7%] rotate-5 [animation-delay:-4s] [animation-duration:6.8s]',
    'bottom-right': 'right-[10%] bottom-[18%] -rotate-4',
};
</script>

<template>
    <div :class="['absolute animate-bob rounded-lg border border-border bg-card/85 text-[0.8125rem] font-medium shadow-menu backdrop-blur-sm', corners[corner]]"><slot /></div>
</template>
