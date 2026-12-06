<script setup lang="ts">
defineProps<{
    /** Leave out to label a group of options through aria-labelledby. */
    for?: string;
    required?: boolean;
}>();
</script>

<template>
    <component
        :is="$props.for ? 'label' : 'span'"
        :for="$props.for"
        class="x-form-label block text-sm font-medium text-muted-foreground"
    >
        <slot /><span v-if="required" class="ml-1 text-destructive-ink" aria-hidden="true">*</span>
    </component>
</template>
