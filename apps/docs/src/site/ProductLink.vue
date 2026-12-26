<script setup lang="ts">
import { NavigationMenuLink, Primitive } from 'reka-ui';

defineOptions({ inheritAttrs: false });

defineProps<{ href: string; /** Inside the header's menu, where following it closes the menu. */ menu?: boolean }>();
</script>

<template>
    <component :is="menu ? NavigationMenuLink : Primitive" as-child><RouterLink :to="href" v-bind="$attrs"><slot /></RouterLink></component>
</template>
