<script setup lang="ts">
/* The name of a page such as Projects, at its top. Buttons for the page go beside it. */
defineProps<{
    title: string;
    /** How many there are, in a pill after the title. */
    count?: number;
    summary: string;
    /** Leaves the summary out on phones. */
    brief?: boolean;
}>();
</script>

<template>
    <div class="flex min-w-0 flex-[1_1_22rem] flex-col gap-1.5">
        <div class="flex items-center gap-3">
            <h1
                :class="[
                    'text-[1.875rem] leading-tight font-semibold tracking-[-0.03em]',
                    brief && 'md:text-[2rem]',
                ]"
            >
                {{ title }}
            </h1>
            <span
                v-if="count !== undefined"
                class="grid h-6.5 place-items-center rounded-full bg-muted px-2.25 font-mono text-[0.8125rem] text-muted-foreground"
                >{{ count }}</span
            >
        </div>
        <p :class="['text-sm text-muted-foreground', brief && 'max-md:hidden']">
            {{ summary }}
        </p>
    </div>
</template>
