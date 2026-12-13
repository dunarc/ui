<script setup lang="ts">
import { XNavMenu } from '@/components/x/nav-menu';
import { groups } from './menus';
</script>

<template>
    <XNavMenu :groups="groups" current="/docs/select" collapsed label="Docs" class="w-14" />
</template>
