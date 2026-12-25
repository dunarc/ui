# Vue and TypeScript

- Single-file components start with `<script setup lang="ts">`, then `<template>`. No Options API and no plain JavaScript files.
- Type props with `defineProps<{ ... }>()` and events with `defineEmits<{ ... }>()`. Give props defaults with `withDefaults`.
- Import from `@/` rather than long relative paths.
- Build pages from the `X*` components. The `{{skill}}` skill says how.
- Keep logic that several pages share in a composable (`useSomething.ts`) beside the code that uses it.
