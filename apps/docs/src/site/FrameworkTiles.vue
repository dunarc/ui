<script setup lang="ts">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import type { Template } from '../../../../packages/cli/src/create';
import { installs } from '../docs/installs';
import { templates } from '../docs/start';
import { frameworkIcons, tileClass } from './frameworkTile';

/** Chooses what a new project is built with. */
const model = defineModel<Template>({ required: true });
</script>

<template>
    <RadioGroupRoot v-model="model" aria-label="Framework" class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <RadioGroupItem v-for="template in templates" :key="template" :value="template" :class="tileClass"><component :is="frameworkIcons[template]" class="size-8" aria-hidden="true" />{{ installs[template] }}</RadioGroupItem>
    </RadioGroupRoot>
</template>
