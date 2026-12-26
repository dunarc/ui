<script setup lang="ts">
import { floating } from '@/lib/preview';
import PageTitle from './page/PageTitle.vue';

/*
 * Only in the kit's own repo: the floating layout shows a page's title itself.
 * A new app gets PageTitle in this file's place, or leaves it out.
 */
defineProps<{
    title: string;
    count?: number;
    summary: string;
    brief?: boolean;
}>();
</script>

<template>
    <PageTitle v-if="!floating" v-bind="$props" />
</template>
