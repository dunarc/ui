<script setup lang="ts">
import { XBreadcrumb } from '@/components/x/breadcrumb';
</script>

<template>
    <XBreadcrumb :items="[{ title: 'Settings' }, { title: 'Team', href: '/settings/team' }, { title: 'Invite people' }]" />
</template>
