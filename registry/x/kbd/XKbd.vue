<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
    <!-- On a button or tooltip it takes the colour of the text around it. -->
    <kbd
        :class="
            cn(
                'x-kbd pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm border border-border bg-muted px-1 font-sans text-[0.6875rem] leading-none font-medium text-muted-foreground select-none in-[.x-button]:border-current/25 in-[.x-button]:bg-current/10 in-[.x-button]:text-inherit in-[.x-tooltip]:border-current/25 in-[.x-tooltip]:bg-current/10 in-[.x-tooltip]:text-inherit [&_svg]:size-3',
                props.class,
            )
        "
    ><slot /></kbd>
</template>
