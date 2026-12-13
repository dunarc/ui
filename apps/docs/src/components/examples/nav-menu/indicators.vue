<script setup lang="ts">
import { XNavMenu } from '@/components/x/nav-menu';
import { items } from './menus';
</script>

<template>
    <div class="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <XNavMenu :items="items" current="/docs/select" indicator="line" label="Line menu" />
        <XNavMenu :items="items" current="/docs/select" indicator="dots" label="Dots menu" />
        <XNavMenu :items="items" current="/docs/select" indicator="curve" label="Curve menu" />
        <XNavMenu :items="items" current="/docs/select" indicator="arrow" label="Arrow menu" />
        <XNavMenu :items="items" current="/docs/select" indicator="hook" label="Hook menu" />
    </div>
</template>
