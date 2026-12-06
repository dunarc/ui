<script setup lang="ts">
defineProps<{
    for?: string;
    required?: boolean;
}>();
</script>

<template>
    <label :for="$props.for" class="x-form-label block text-sm font-medium text-muted-foreground">
        <slot /><span v-if="required" class="ml-1 text-destructive-ink" aria-hidden="true">*</span>
    </label>
</template>
