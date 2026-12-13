<script setup lang="ts">
import { XNavMenu } from '@/components/x/nav-menu';
import { items } from './menus';
</script>

<template>
    <div class="grid w-full gap-6 sm:grid-cols-2">
        <XNavMenu :items="items" current="/docs/select" indicator="curve" branches="current" label="Curve menu, current page only" />
        <XNavMenu :items="items" current="/docs/select" indicator="arrow" branches="current" label="Arrow menu, current page only" />
    </div>
</template>
