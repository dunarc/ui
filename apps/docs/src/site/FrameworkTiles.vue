<script setup lang="ts" generic="T extends Template | 'manual'">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import type { Component } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import type { Template } from '../../../../packages/cli/src/create';
import { frameworks, manual } from '../docs/start';
import { AstroIcon, LaravelIcon, NuxtIcon, ViteIcon, VueIcon } from './productIcons';

/** Chooses what a project is built with. */
const model = defineModel<T>({ required: true });
defineProps<{ options: T[] }>();

const names = { ...frameworks, manual };
const icons: Record<Template | 'manual', Component> = { laravel: LaravelIcon, vite: ViteIcon, nuxt: NuxtIcon, astro: AstroIcon, manual: VueIcon };
</script>

<template>
    <RadioGroupRoot v-model="model" aria-label="Framework" :class="['grid grid-cols-2 gap-2.5', options.length > 4 ? 'sm:grid-cols-5' : 'sm:grid-cols-4']">
        <RadioGroupItem
            v-for="option in options"
            :key="option"
            :value="option"
            :class="['flex flex-col items-center justify-center gap-3 rounded-[1.25rem] border border-transparent bg-muted text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=checked]:border-foreground data-[state=checked]:text-foreground max-sm:last:odd:col-span-2', focusClass]"
        >
            <component :is="icons[option]" class="size-8" aria-hidden="true" />{{ names[option].name }}
        </RadioGroupItem>
    </RadioGroupRoot>
</template>
