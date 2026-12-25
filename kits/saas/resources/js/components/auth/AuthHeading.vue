<script setup lang="ts">
import type { Component } from 'vue';
import { useAuthAlign } from './context';

/*
 * The title of a sign-in page, with an icon tile above it when the page has one.
 * The default slot is the line under the title.
 */
defineProps<{ title: string; icon?: Component }>();

const center = useAuthAlign() === 'center';
</script>

<template>
    <div
        :class="[
            'flex flex-col gap-2.5',
            center ? 'items-center text-center' : 'items-start',
        ]"
    >
        <slot name="media">
            <span
                v-if="icon"
                class="relative mb-2.5 grid size-13 place-items-center rounded-[0.9375rem] border border-border bg-card text-primary-ink"
            >
                <component :is="icon" class="size-5.5" aria-hidden="true" />
                <slot name="badge" />
            </span>
        </slot>
        <h1
            class="text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em] text-foreground"
        >
            {{ title }}
        </h1>
        <p
            v-if="$slots.default"
            class="max-w-96 text-[0.9375rem] leading-normal text-muted-foreground"
        >
            <slot />
        </p>
    </div>
</template>
